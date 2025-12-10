"""
Stock API Service - 使用 AKShare 获取港股数据
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import akshare as ak
import pandas as pd
from datetime import datetime, timedelta
from typing import Optional, Dict, Any, List
import traceback
import time

app = FastAPI(title="Stock API Service", version="1.0.0")


def retry_fetch(fetch_func, max_retries=3, delay=2):
    """带重试的数据获取"""
    last_error = None
    for i in range(max_retries):
        try:
            return fetch_func()
        except Exception as e:
            last_error = e
            print(f"[WARN] Fetch failed (attempt {i+1}/{max_retries}): {e}")
            if i < max_retries - 1:
                time.sleep(delay * (i + 1))  # 递增延迟
    raise last_error

# 允许跨域请求（Next.js 前端调用）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============ 缓存配置 ============
CACHE_DURATION = 600  # 缓存 10 分钟（600秒），减少请求频率
cache_store: Dict[str, Any] = {}
cache_timestamps: Dict[str, float] = {}


def get_cached(key: str) -> Optional[Any]:
    """获取缓存数据"""
    if key in cache_store:
        if time.time() - cache_timestamps.get(key, 0) < CACHE_DURATION:
            return cache_store[key]
    return None


def set_cache(key: str, data: Any):
    """设置缓存数据"""
    cache_store[key] = data
    cache_timestamps[key] = time.time()


# ============ 常量配置 ============

# HSCEI 成分股代码列表（恒生中国企业指数主要成分股）
HSCEI_CONSTITUENTS = [
    "00700",  # 腾讯控股
    "09988",  # 阿里巴巴
    "03690",  # 美团
    "01810",  # 小米集团
    "01211",  # 比亚迪股份
    "00941",  # 中国移动
    "00005",  # 汇丰控股
    "00388",  # 香港交易所
    "01299",  # 友邦保险
    "02318",  # 中国平安
    "00386",  # 中国石油化工
    "03968",  # 招商银行
    "00857",  # 中国石油
    "00939",  # 建设银行
    "01398",  # 工商银行
    "01288",  # 农业银行
    "03988",  # 中国银行
    "02628",  # 中国人寿
    "00883",  # 中国海洋石油
    "02020",  # 安踏体育
]

# 股票中文名称映射
STOCK_NAMES = {
    "00700": "腾讯控股",
    "09988": "阿里巴巴",
    "03690": "美团",
    "01810": "小米集团",
    "01211": "比亚迪股份",
    "00941": "中国移动",
    "00005": "汇丰控股",
    "00388": "香港交易所",
    "01299": "友邦保险",
    "02318": "中国平安",
    "00386": "中国石油化工",
    "03968": "招商银行",
    "00857": "中国石油",
    "00939": "建设银行",
    "01398": "工商银行",
    "01288": "农业银行",
    "03988": "中国银行",
    "02628": "中国人寿",
    "00883": "中国海洋石油",
    "02020": "安踏体育",
}


# ============ 数据获取函数（带缓存） ============

def fetch_hk_spot_data() -> pd.DataFrame:
    """获取港股实时行情（带缓存和重试）"""
    cached = get_cached("hk_spot")
    if cached is not None:
        print("[INFO] Using cached HK spot data")
        return cached
    
    print("[INFO] Fetching HK spot data from AKShare...")
    df = retry_fetch(ak.stock_hk_spot_em)
    set_cache("hk_spot", df)
    print(f"[INFO] Fetched {len(df)} stocks")
    return df


def fetch_hk_index_data() -> pd.DataFrame:
    """获取港股指数行情（带缓存和重试）"""
    cached = get_cached("hk_index")
    if cached is not None:
        print("[INFO] Using cached HK index data")
        return cached
    
    print("[INFO] Fetching HK index data from AKShare...")
    df = retry_fetch(ak.stock_hk_index_spot_em)
    set_cache("hk_index", df)
    return df


# ============ API 路由 ============

@app.get("/")
async def root():
    return {"message": "Stock API Service is running", "version": "1.0.0"}


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}


@app.get("/api/hscei")
async def get_hscei_index():
    """
    获取恒生中国企业指数 (HSCEI) 的实时行情
    """
    try:
        df = fetch_hk_index_data()
        
        # 查找 HSCEI
        hscei_row = df[df['代码'].str.contains('HSCEI', case=False, na=False)]
        
        if hscei_row.empty:
            hscei_row = df[df['名称'].str.contains('国企|中国企业', na=False)]
        
        if hscei_row.empty:
            return {
                "code": "HSCEI",
                "name": "恒生中国企业指数",
                "price": 0,
                "change": 0,
                "changePercent": 0,
                "open": 0,
                "high": 0,
                "low": 0,
                "prevClose": 0,
                "volume": "0",
                "error": "暂无实时数据"
            }
        
        row = hscei_row.iloc[0]
        
        return {
            "code": "HSCEI",
            "name": str(row.get('名称', '恒生中国企业指数')),
            "price": float(row.get('最新价', 0) or 0),
            "change": float(row.get('涨跌额', 0) or 0),
            "changePercent": float(row.get('涨跌幅', 0) or 0),
            "open": float(row.get('今开', 0) or 0),
            "high": float(row.get('最高', 0) or 0),
            "low": float(row.get('最低', 0) or 0),
            "prevClose": float(row.get('昨收', 0) or 0),
            "volume": str(row.get('成交额', '0')),
        }
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/stocks")
async def get_hscei_constituents():
    """
    获取 HSCEI 成分股的实时行情列表
    """
    try:
        df = fetch_hk_spot_data()
        
        stocks = []
        for code in HSCEI_CONSTITUENTS:
            stock_row = df[df['代码'] == code]
            
            if not stock_row.empty:
                row = stock_row.iloc[0]
                stocks.append({
                    "id": code,
                    "symbol": code,
                    "name": STOCK_NAMES.get(code, str(row.get('名称', ''))),
                    "latestPrice": float(row.get('最新价', 0) or 0),
                    "change": float(row.get('涨跌额', 0) or 0),
                    "changePercent": float(row.get('涨跌幅', 0) or 0),
                    "open": float(row.get('今开', 0) or 0),
                    "high": float(row.get('最高', 0) or 0),
                    "low": float(row.get('最低', 0) or 0),
                    "prevClose": float(row.get('昨收', 0) or 0),
                    "volume": str(row.get('成交量', '0')),
                    "turnover": str(row.get('成交额', '0')),
                    "pe": float(row.get('市盈率', 0) or 0),
                    "pb": float(row.get('市净率', 0) or 0),
                })
            else:
                stocks.append({
                    "id": code,
                    "symbol": code,
                    "name": STOCK_NAMES.get(code, f"股票{code}"),
                    "latestPrice": 0,
                    "change": 0,
                    "changePercent": 0,
                    "open": 0,
                    "high": 0,
                    "low": 0,
                    "prevClose": 0,
                    "volume": "0",
                    "turnover": "0",
                    "pe": 0,
                    "pb": 0,
                })
        
        return stocks
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/stock/{code}")
async def get_stock_detail(code: str):
    """
    获取单只港股的详细信息
    """
    try:
        df = fetch_hk_spot_data()
        code = code.zfill(5)
        stock_row = df[df['代码'] == code]
        
        if stock_row.empty:
            raise HTTPException(status_code=404, detail=f"Stock {code} not found")
        
        row = stock_row.iloc[0]
        
        return {
            "id": code,
            "symbol": code,
            "name": STOCK_NAMES.get(code, str(row.get('名称', ''))),
            "latestPrice": float(row.get('最新价', 0) or 0),
            "change": float(row.get('涨跌额', 0) or 0),
            "changePercent": float(row.get('涨跌幅', 0) or 0),
            "open": float(row.get('今开', 0) or 0),
            "high": float(row.get('最高', 0) or 0),
            "low": float(row.get('最低', 0) or 0),
            "prevClose": float(row.get('昨收', 0) or 0),
            "volume": str(row.get('成交量', '0')),
            "turnover": str(row.get('成交额', '0')),
            "pe": float(row.get('市盈率', 0) or 0),
            "pb": float(row.get('市净率', 0) or 0),
            "amplitude": float(row.get('振幅', 0) or 0),
            "marketCap": str(row.get('总市值', '0')),
        }
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/stock/{code}/kline")
async def get_stock_kline(
    code: str,
    period: str = "daily",
    days: int = 60,
    adjust: str = ""
):
    """
    获取港股 K 线数据
    """
    try:
        code = code.zfill(5)
        cache_key = f"kline_{code}_{period}_{days}"
        
        # 检查缓存
        cached = get_cached(cache_key)
        if cached is not None:
            return cached
        
        print(f"[INFO] Fetching kline for {code}...")
        
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days * 2)
        
        def fetch_kline():
            return ak.stock_hk_hist(
                symbol=code,
                period=period,
                start_date=start_date.strftime("%Y%m%d"),
                end_date=end_date.strftime("%Y%m%d"),
                adjust=adjust
            )
        
        df = retry_fetch(fetch_kline)
        
        if df.empty:
            return []
        
        df = df.tail(days)
        
        kline_data = []
        for _, row in df.iterrows():
            date_val = row['日期']
            if isinstance(date_val, pd.Timestamp):
                time_str = date_val.strftime("%Y-%m-%d")
            else:
                time_str = str(date_val)
            
            kline_data.append({
                "time": time_str,
                "open": float(row.get('开盘', 0) or 0),
                "high": float(row.get('最高', 0) or 0),
                "low": float(row.get('最低', 0) or 0),
                "close": float(row.get('收盘', 0) or 0),
                "volume": float(row.get('成交量', 0) or 0),
            })
        
        # 缓存结果
        set_cache(cache_key, kline_data)
        
        return kline_data
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/index/kline")
async def get_index_kline(
    code: str = "HSCEI",
    days: int = 60
):
    """
    获取恒生指数 K 线数据
    """
    try:
        cache_key = f"index_kline_{code}_{days}"
        
        cached = get_cached(cache_key)
        if cached is not None:
            return cached
        
        print(f"[INFO] Fetching index kline for {code}...")
        
        def fetch_index_kline():
            return ak.stock_hk_index_daily_em(symbol=code)
        
        df = retry_fetch(fetch_index_kline)
        
        if df.empty:
            return []
        
        df = df.tail(days)
        
        kline_data = []
        for _, row in df.iterrows():
            date_val = row['date']
            if isinstance(date_val, pd.Timestamp):
                time_str = date_val.strftime("%Y-%m-%d")
            else:
                time_str = str(date_val)
            
            kline_data.append({
                "time": time_str,
                "open": float(row.get('open', 0) or 0),
                "high": float(row.get('high', 0) or 0),
                "low": float(row.get('low', 0) or 0),
                "close": float(row.get('close', 0) or 0),
                "volume": float(row.get('volume', 0) or 0),
            })
        
        set_cache(cache_key, kline_data)
        
        return kline_data
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# 启动时预加载数据（可选，如果失败不影响服务启动）
@app.on_event("startup")
async def startup_event():
    """服务启动时预加载数据"""
    print("[INFO] Service started. Data will be loaded on first request.")
    print("[INFO] Cache duration: 10 minutes")
    print("[INFO] Tip: First request may take 1-2 minutes, subsequent requests will be fast.")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
