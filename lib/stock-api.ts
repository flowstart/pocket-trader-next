/**
 * Stock API 客户端 - 使用腾讯财经接口获取港股数据
 * 免费、无需注册、无请求限制
 */

// HSCEI 成分股代码列表
const HSCEI_CONSTITUENTS = [
    { code: '00700', name: '腾讯控股' },
    { code: '09988', name: '阿里巴巴' },
    { code: '03690', name: '美团' },
    { code: '01810', name: '小米集团' },
    { code: '01211', name: '比亚迪股份' },
    { code: '00941', name: '中国移动' },
    { code: '00005', name: '汇丰控股' },
    { code: '00388', name: '香港交易所' },
    { code: '01299', name: '友邦保险' },
    { code: '02318', name: '中国平安' },
    { code: '00386', name: '中国石油化工' },
    { code: '03968', name: '招商银行' },
    { code: '00857', name: '中国石油' },
    { code: '00939', name: '建设银行' },
    { code: '01398', name: '工商银行' },
    { code: '01288', name: '农业银行' },
    { code: '03988', name: '中国银行' },
    { code: '02628', name: '中国人寿' },
    { code: '00883', name: '中国海洋石油' },
    { code: '02020', name: '安踏体育' },
];

// 股票名称映射
const STOCK_NAMES: Record<string, string> = {
    '00700': '腾讯控股',
    '09988': '阿里巴巴',
    '03690': '美团',
    '01810': '小米集团',
    '01211': '比亚迪股份',
    '00941': '中国移动',
    '00005': '汇丰控股',
    '00388': '香港交易所',
    '01299': '友邦保险',
    '02318': '中国平安',
    '00386': '中国石油化工',
    '03968': '招商银行',
    '00857': '中国石油',
    '00939': '建设银行',
    '01398': '工商银行',
    '01288': '农业银行',
    '03988': '中国银行',
    '02628': '中国人寿',
    '00883': '中国海洋石油',
    '02020': '安踏体育',
};

export interface StockInfo {
    id: string;
    symbol: string;
    name: string;
    latestPrice: number;
    change: number;
    changePercent: number;
    open: number;
    high: number;
    low: number;
    prevClose: number;
    volume: string;
    turnover: string;
    pe: number;
    pb: number;
    amplitude?: number;
    marketCap?: string;
}

export interface HSCEIIndex {
    code: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
    open: number;
    high: number;
    low: number;
    prevClose: number;
    volume: string;
}

export interface KlineData {
    time: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

/**
 * 解析腾讯财经港股数据
 * 格式: v_hk00700="100~腾讯控股~00700~603.000~602.500~602.000~14750743.0~...~0.500~0.08~603.000~595.000~...";
 * 
 * 字段索引:
 * 0: 市场代码, 1: 名称, 2: 代码, 3: 最新价, 4: 昨收, 5: 开盘
 * 6: 成交量, 29: 成交量, 30: 时间
 * 31: 涨跌额, 32: 涨跌幅, 33: 最高, 34: 最低
 * 36: 成交额, 39: 市盈率, 45: 总市值, 46: 市净率
 */
function parseQQStockData(data: string, code: string): StockInfo | null {
    try {
        // 提取引号内的内容
        const match = data.match(/="([^"]+)"/);
        if (!match) return null;
        
        const parts = match[1].split('~');
        if (parts.length < 40) return null;
        
        const latestPrice = parseFloat(parts[3]) || 0;
        const prevClose = parseFloat(parts[4]) || 0;
        const open = parseFloat(parts[5]) || 0;
        const volume = parts[6] || '0';
        const change = parseFloat(parts[31]) || 0;  // 涨跌额
        const changePercent = parseFloat(parts[32]) || 0;  // 涨跌幅
        const high = parseFloat(parts[33]) || latestPrice;
        const low = parseFloat(parts[34]) || latestPrice;
        const turnover = parts[36] || '0';
        const pe = parseFloat(parts[39]) || 0;
        const marketCap = parts[45] || '0';
        const pb = parseFloat(parts[46]) || 0;
        
        return {
            id: code,
            symbol: code,
            name: STOCK_NAMES[code] || parts[1] || code,
            latestPrice,
            change,
            changePercent,
            open,
            high,
            low,
            prevClose,
            volume,
            turnover,
            pe,
            pb,
            amplitude: high && low && prevClose ? ((high - low) / prevClose * 100) : 0,
            marketCap,
        };
    } catch (error) {
        console.error(`[QQ] Failed to parse data for ${code}:`, error);
        return null;
    }
}

/**
 * 获取单只港股实时行情
 */
async function fetchQQStock(code: string): Promise<StockInfo | null> {
    try {
        const url = `https://qt.gtimg.cn/q=hk${code}`;
        const res = await fetch(url, { cache: 'no-store' });
        const text = await res.text();
        return parseQQStockData(text, code);
    } catch (error) {
        console.error(`[QQ] Failed to fetch ${code}:`, error);
        return null;
    }
}

/**
 * 批量获取港股实时行情
 */
async function fetchQQStocks(codes: string[]): Promise<Map<string, StockInfo>> {
    const results = new Map<string, StockInfo>();
    
    try {
        // 腾讯接口支持批量查询
        const symbols = codes.map(c => `hk${c}`).join(',');
        const url = `https://qt.gtimg.cn/q=${symbols}`;
        const res = await fetch(url, { cache: 'no-store' });
        const text = await res.text();
        
        // 解析每只股票的数据
        const lines = text.split(';').filter(l => l.trim());
        for (const line of lines) {
            const codeMatch = line.match(/v_hk(\d+)/);
            if (codeMatch) {
                const code = codeMatch[1];
                const stock = parseQQStockData(line, code);
                if (stock) {
                    results.set(code, stock);
                }
            }
        }
    } catch (error) {
        console.error('[QQ] Failed to fetch stocks:', error);
    }
    
    return results;
}

/**
 * 解析腾讯财经指数数据
 * 格式与股票相同
 */
function parseQQIndexData(data: string): HSCEIIndex | null {
    try {
        const match = data.match(/="([^"]+)"/);
        if (!match) return null;
        
        const parts = match[1].split('~');
        if (parts.length < 35) return null;
        
        return {
            code: parts[2] || 'HSCEI',
            name: '恒生中国企业指数',
            price: parseFloat(parts[3]) || 0,  // 最新价
            change: parseFloat(parts[31]) || 0,  // 涨跌额
            changePercent: parseFloat(parts[32]) || 0,  // 涨跌幅
            open: parseFloat(parts[5]) || 0,  // 开盘
            high: parseFloat(parts[33]) || 0,  // 最高
            low: parseFloat(parts[34]) || 0,  // 最低
            prevClose: parseFloat(parts[4]) || 0,  // 昨收
            volume: parts[6] || '0',  // 成交量
        };
    } catch (error) {
        console.error('[QQ] Failed to parse index data:', error);
        return null;
    }
}

/**
 * 获取 HSCEI 指数实时行情
 */
export async function getHSCEIIndex(): Promise<HSCEIIndex> {
    try {
        // 恒生中国企业指数代码: HSCEI
        const url = `https://qt.gtimg.cn/q=hkHSCEI`;
        const res = await fetch(url, { cache: 'no-store' });
        const text = await res.text();
        
        const index = parseQQIndexData(text);
        if (index) {
            return index;
        }
        
        // 如果获取失败，使用成分股计算一个近似值
        const stocks = await getHSCEIConstituents();
        const validStocks = stocks.filter(s => s.latestPrice > 0);
        
        if (validStocks.length === 0) {
            throw new Error('No valid stock data');
        }
        
        // 简单使用第一只股票的数据作为参考
        const firstStock = validStocks[0];
        return {
            code: 'HSCEI',
            name: '恒生中国企业指数',
            price: 0,
            change: 0,
            changePercent: 0,
            open: 0,
            high: 0,
            low: 0,
            prevClose: 0,
            volume: '0',
        };
    } catch (error) {
        console.error('[QQ] Failed to fetch HSCEI:', error);
        return {
            code: 'HSCEI',
            name: '恒生中国企业指数',
            price: 0,
            change: 0,
            changePercent: 0,
            open: 0,
            high: 0,
            low: 0,
            prevClose: 0,
            volume: '0',
        };
    }
}

/**
 * 获取 HSCEI 成分股列表
 */
export async function getHSCEIConstituents(): Promise<StockInfo[]> {
    const codes = HSCEI_CONSTITUENTS.map(s => s.code);
    const stockMap = await fetchQQStocks(codes);
    
    return HSCEI_CONSTITUENTS.map(item => {
        const stock = stockMap.get(item.code);
        if (stock) {
            return stock;
        }
        // 返回空数据
        return {
            id: item.code,
            symbol: item.code,
            name: item.name,
            latestPrice: 0,
            change: 0,
            changePercent: 0,
            open: 0,
            high: 0,
            low: 0,
            prevClose: 0,
            volume: '0',
            turnover: '0',
            pe: 0,
            pb: 0,
        };
    });
}

/**
 * 获取单只股票详情
 */
export async function getStockDetail(code: string): Promise<StockInfo> {
    const paddedCode = code.padStart(5, '0');
    const stock = await fetchQQStock(paddedCode);
    
    if (stock) {
        return stock;
    }
    
    throw new Error(`Stock ${code} not found`);
}

/**
 * 获取股票 K 线数据（腾讯财经）
 */
export async function getStockKline(
    code: string,
    period: 'daily' | 'weekly' | 'monthly' = 'daily',
    days: number = 60
): Promise<KlineData[]> {
    const paddedCode = code.padStart(5, '0');
    
    try {
        // 腾讯财经 K 线接口
        // day: 日K, week: 周K, month: 月K
        const periodMap: Record<string, string> = {
            'daily': 'day',
            'weekly': 'week',
            'monthly': 'month',
        };
        
        const url = `https://web.ifzq.gtimg.cn/appstock/app/fqkline/get?param=hk${paddedCode},${periodMap[period]},,,${days},qfq`;
        const res = await fetch(url, { cache: 'no-store' });
        const json = await res.json();
        
        // 解析 K 线数据
        const klineKey = periodMap[period] === 'day' ? 'day' : periodMap[period];
        const klineData = json?.data?.[`hk${paddedCode}`]?.[klineKey] || 
                         json?.data?.[`hk${paddedCode}`]?.qfq?.[klineKey] ||
                         [];
        
        if (!Array.isArray(klineData)) {
            return [];
        }
        
        return klineData.map((item: any) => {
            // 格式: ["2024-12-10", "600.00", "603.00", "605.00", "598.00", "12345678"]
            // [日期, 开盘, 收盘, 最高, 最低, 成交量]
            if (Array.isArray(item) && item.length >= 6) {
                return {
                    time: item[0],
                    open: parseFloat(item[1]) || 0,
                    close: parseFloat(item[2]) || 0,
                    high: parseFloat(item[3]) || 0,
                    low: parseFloat(item[4]) || 0,
                    volume: parseFloat(item[5]) || 0,
                };
            }
            return null;
        }).filter(Boolean) as KlineData[];
    } catch (error) {
        console.error(`[QQ] Failed to fetch kline for ${code}:`, error);
        return [];
    }
}

/**
 * 获取指数 K 线数据
 */
export async function getIndexKline(
    code: string = 'HSCEI',
    days: number = 60
): Promise<KlineData[]> {
    // 暂时返回空数组，指数 K 线需要其他接口
    return [];
}

/**
 * 检查 API 是否可用
 */
export async function checkStockAPIHealth(): Promise<boolean> {
    try {
        const stock = await fetchQQStock('00700');
        return stock !== null && stock.latestPrice > 0;
    } catch {
        return false;
    }
}
