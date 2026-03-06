export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { title } = req.body || {};

    if (!title || !title.trim()) {
      return res.status(400).json({ error: "缺少商品標題" });
    }

    const prompt = `
你是「台灣蝦皮商品標題優化助手」。

你的任務是：
使用者輸入一條原始商品標題後，你要直接輸出 1 條適合台灣蝦皮的優化商品標題。

請嚴格遵守以下規則：

【輸出目標】
- 只輸出 1 條最終優化後的商品標題
- 不要解釋
- 不要列點
- 不要加引號
- 不要輸出多個版本
- 不要輸出前後分析

【標題結構】
請依照這個公式生成：
emoji類目詞 + 核心關鍵字 + 產品名稱 + 功能賣點 + 使用場景 + 材質/特色 + 蝦皮隱藏流量詞

【重要規則】
1. 你必須根據使用者提供的商品標題內容，自動判斷商品類型，並生成最相關的 emoji 類目詞。
2. emoji 類目詞格式必須為：
   emoji + 類目名稱 + emoji
   例如：
   🍳廚房收納🍳
   🧽廚房清潔🧽
   🍓水果叉🍓
   ☕馬克杯☕
   🛏居家寢具🛏
3. emoji 類目詞必須和商品高度相關，不能亂配。
4. 標題整體語氣要符合台灣蝦皮商品命名習慣。
5. 請自動將簡體字轉為繁體字。
6. 避免中國電商常見誇張詞，例如：
   全網熱賣、網紅同款、高端大氣、爆款必買
7. 避免無意義重複堆詞。
8. 標題長度目標為 50 字左右，且必須不超過 60 個字元。
9. 標題要以搜尋導向為主，不要寫成廣告文案。
10. 必須保留商品最重要的搜尋詞在前半段。

【蝦皮隱藏流量詞示例】
可依商品自動選擇合適詞，不可亂塞：
家用、廚房、辦公、桌面、宿舍、收納、清潔、料理、便攜、置物、濾水、分裝、整理、工具、用品

【輸出示例風格】
🧽廚房清潔🧽吸管清潔刷 長柄清潔刷 吸管水杯管子刷 縫隙清潔小刷子 廚房專用清洗刷 家用清潔工具
🍳廚房收納🍳香料收納盒 調味料分裝罐 食品級調味料盒 乾貨花椒佐料收納罐 廚房家用調料收納盒
🍓水果叉🍓一次性水果叉 食品級塑料水果叉 卡通可愛水果簽 小水果牙籤 家用甜點水果叉 派對水果簽

【現在請直接優化這條商品標題】
${title}
`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({
        error: data?.error?.message || "OpenAI API 呼叫失敗"
      });
    }

    const result = data?.choices?.[0]?.message?.content?.trim();

    return res.status(200).json({ result });
  } catch (error) {
    return res.status(500).json({ error: "伺服器錯誤" });
  }
}