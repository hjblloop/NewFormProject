from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any
import uvicorn
import os
from collections import Counter
import requests
from dotenv import load_dotenv
from enum import Enum
import json
import google.generativeai as genai

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class StrategyRequest(BaseModel):
    companyDescription: str = Field(..., description="Details on what kind of company/product they are making ads for")
    winningCategory: str = Field(..., description="The category that came out on top in market research")
    chartData: List[Dict[str, Any]] = Field(..., description="The frequency distribution list from Step 1")

class SingleHookClassification(BaseModel):
    primary_category: str = Field(
        description="The exact name of the category that best fits the ad hook."
    )
    reasoning: str = Field(
        description="A brief one-sentence explanation of why this hook belongs in this category."
    )
    
gemini_model = genai.GenerativeModel(
    model_name="gemini-3.1-flash-lite",
    generation_config={
        "response_mime_type": "application/json",
        "response_schema": SingleHookClassification,
    }
)

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
client = genai.GenerativeModel(
    model_name="gemini-3.1-flash-lite",
    generation_config={"response_mime_type": "application/json", "response_schema": SingleHookClassification}
)
PIPIADS_API_URL = "https://www.pipispy.com/open-api/v1/data"
PIPIADS_TOKEN = os.getenv("PIPIADS_API_TOKEN")

class HookCategoryInput(BaseModel):
    name: str
    description: str

class ClassificationRequest(BaseModel):
    pipiadsHookDescription: str
    activeCategories: List[HookCategoryInput]

class HookCategoryInput(BaseModel):
    name: str
    description: str

class PlatformEnum(str, Enum):
    tiktok = "tiktok"
    facebook = "facebook"

class HookCategoryInput(BaseModel):
    name: str
    description: str

class TargetMetricsFilter(BaseModel):
    timeframe_min: Optional[int] = Field(default=None, description="Unix timestamp minimum boundaries")
    timeframe_max: Optional[int] = Field(default=None, description="Unix timestamp maximum boundaries")
    platform: PlatformEnum = Field(default=PlatformEnum.tiktok)
    views_min: Optional[int] = Field(default=None)
    views_max: Optional[int] = Field(default=None)
    conv_min: Optional[float] = Field(default=None)
    conv_max: Optional[float] = Field(default=None)

class AutoResearchRequest(BaseModel):
    searchKeyword: str
    activeCategories: List[HookCategoryInput]
    filters: TargetMetricsFilter

class SingleHookClassification(BaseModel):
    primary_category: str
    confidence_score: float

@app.get("/api/test-gemini")
async def test_gemini():
    try:
        model = genai.GenerativeModel("gemini-3.1-flash-lite")
        response = model.generate_content("Say 'System linked successfully!'")
        return {"status": "success", "response": response.text.strip()}
    except Exception as e:
        return {"status": "failed", "error": str(e)}

@app.post("/api/auto-research-chart")
async def run_auto_research(payload: AutoResearchRequest):
    print("payload: ", payload)
    
    if not payload.activeCategories:
        raise HTTPException(status_code=400, detail="Please provide active categories.")

    pipiads_headers = {
        "Authorization": f"Bearer {PIPIADS_TOKEN}",
        "Content-Type": "application/json"
    }
    
    pipiads_payload = {
        "key": PIPIADS_TOKEN,
        "uri": "/v3/api/open/adspy/list",
        "params": {
            "is_participle": False,
            "search_type": 1,
            "sort": 2,          
            "sort_type": "desc",
            "current_page": 1,
            "page_size": 10,
            "plat_type": 1 if payload.filters.platform.value == "tiktok" else 2, 
            "extend_keywords": [],
            "ad_language": ["en"]
        }
    }
    
    if payload.searchKeyword:
        keyword_list = payload.searchKeyword.split(" ") if " " in payload.searchKeyword else [payload.searchKeyword]
        
        pipiads_payload["params"]["extend_keywords"] = []
        for kw in keyword_list:
            pipiads_payload["params"]["extend_keywords"].append({
                "type": 1,
                "keyword": kw 
            })
        print("Generated PiPiADS payload structure:", pipiads_payload["params"]["extend_keywords"])

    inner_params = pipiads_payload["params"]

    if payload.filters.timeframe_min:
        inner_params["create_time_start"] = payload.filters.timeframe_min
    if payload.filters.timeframe_max:
        inner_params["create_time_end"] = payload.filters.timeframe_max
        
    if payload.filters.views_min is not None:
        inner_params["play_count_min"] = payload.filters.views_min
    if payload.filters.views_max is not None:
        inner_params["play_count_max"] = payload.filters.views_max
        
    if payload.filters.conv_min is not None:
        inner_params["estimated_conversion_min"] = payload.filters.conv_min
    if payload.filters.conv_max is not None:
        inner_params["estimated_conversion_max"] = payload.filters.conv_max

    print("Outgoing Outbound payload structure to PiPiAds: ", json.dumps(pipiads_payload, indent=2))

    try:
        ad_response = requests.post(PIPIADS_API_URL, json=pipiads_payload, headers=pipiads_headers)
        if ad_response.status_code != 200:
            raise HTTPException(status_code=500, detail="Failed connecting to adspy database provider engine.")
            
        ad_data = ad_response.json()
        
        raw_ads = ad_data.get("data", {}).get("data", [])
        print("raw_ads: ", ad_data)

        if not raw_ads:
            return {"chart_data": [], "total_analyzed": 0, "message": "No ads matched specified search parameters."}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scraper data layer crashed: {str(e)}")

    allowed_names = [c.name for c in payload.activeCategories]
    
    classified_results = []
    ads_by_category: Dict[str, List[Dict[str, Any]]] = {
        cat.name: [] for cat in payload.activeCategories
    }
    allowed_names = [c.name for c in payload.activeCategories]
    
    print("ad_response: ", ad_response)

    for item in raw_ads:
        if not isinstance(item, dict):
            continue

        hook_text = (
            item.get("ai_analysis_main_hook") or 
            item.get("desc") or 
            item.get("app_title")
        )
        
        if not hook_text or not str(hook_text).strip():
            continue
        
        categories_list_str = "\n".join([f"- {c.name}: {c.description}" for c in payload.activeCategories])

        try:
            prompt = (
                f"System instruction: Classify this ad hook into exactly ONE category from this list:\n"
                f"{categories_list_str}\n\n"
                f"Hook text to evaluate: \"{hook_text}\""
            )
            
            response = gemini_model.generate_content(prompt)
            parsed_res = json.loads(response.text)
            
            primary_cat = parsed_res.get("primary_category")
            reasoning_text = parsed_res.get("reasoning", "No classification rationale provided.")
            
            if primary_cat not in allowed_names:
                primary_cat = allowed_names[0]
                
            classified_results.append(primary_cat)
            
            ads_by_category[primary_cat].append({
                "id": item.get("ad_id") or item.get("video_id"),
                "title": item.get("app_title") or item.get("desc"),
                "hook": hook_text,
                "reasoning": reasoning_text,
                "video_url": item.get("video_url"),
                "cover": item.get("cover"),
                "minCPA": item.get("min_cpa"),
                "minCPM": item.get("min_cpm")
            })
                
        except Exception as e:
            print(f"Gemini evaluation engine glitch skipped row item: {e}")
            continue

    frequency_map = Counter(classified_results)

    formatted_chart_data = [
        {"category": cat, "count": frequency_map[cat]} for cat in allowed_names
    ]

    return {
        "chart_data": formatted_chart_data,
        "ads_by_category": ads_by_category,
        "total_analyzed": len(classified_results)
    }

@app.post("/api/generate-execution-plan")
async def generate_execution_plan(payload: StrategyRequest):
    if not payload.companyDescription.strip():
        raise HTTPException(status_code=400, detail="Company description cannot be empty.")

    distribution_summary = ", ".join([f"{item['category']}: {item['count']} ads" for item in payload.chartData])

    execution_prompt = (
        f"You are a master direct-response media buyer and ad copywriter.\n"
        f"Analyze this e-commerce market research data and generate an actionable ad execution plan.\n\n"
        f"TARGET COMPANY DESCRIPTION:\n{payload.companyDescription}\n\n"
        f"WINNING HOOK CATEGORY IDENTIFIED FROM COMPETITORS:\n- {payload.winningCategory}\n\n"
        f"MARKET OVERVIEW DATA DISTRIBUTION:\n- {distribution_summary}\n\n"
        f"Provide a structured response with the following clearly labeled sections:\n"
        f"1. STRATEGIC ANGLE: Why this specific hook style works for their target market.\n"
        f"2. THREE HOOK VARIATIONS: Write 3 ready-to-use hooks specifically tailored for their company utilizing the winning category format.\n"
        f"3. VISUAL DIRECTION: Describe the exact type of raw, engaging user-generated content (UGC) visuals that must pair with these hooks to maximize CTR."
    )

    try:
        strategy_model = genai.GenerativeModel("gemini-3.1-flash-lite")
        strategy_response = strategy_model.generate_content(execution_prompt)
        
        return {"execution_plan": strategy_response.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Strategy generation layer failed: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("server:app", host="0.0.0.0", port=8000, reload=True)
    print("Server started at http://0.0.0.0:8000")
