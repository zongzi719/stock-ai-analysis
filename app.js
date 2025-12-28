// 配置管理
const Config = {
    apiUrl: '',
    apiKey: '',
    modelName: 'deepseek-chat',

    load() {
        this.apiUrl = localStorage.getItem('stockai_api_url') || '';
        this.apiKey = localStorage.getItem('stockai_api_key') || '';
        this.modelName = localStorage.getItem('stockai_model_name') || 'deepseek-chat';
    },

    save() {
        localStorage.setItem('stockai_api_url', this.apiUrl);
        localStorage.setItem('stockai_api_key', this.apiKey);
        localStorage.setItem('stockai_model_name', this.modelName);
    },

    isValid() {
        return this.apiUrl && this.apiKey;
    }
};

// 历史记录管理
const History = {
    records: [],

    load() {
        const data = localStorage.getItem('stockai_history');
        this.records = data ? JSON.parse(data) : [];
    },

    save() {
        localStorage.setItem('stockai_history', JSON.stringify(this.records));
    },

    add(record) {
        this.records.unshift(record);
        // 只保留最近100条
        if (this.records.length > 100) {
            this.records = this.records.slice(0, 100);
        }
        this.save();
    },

    clear() {
        this.records = [];
        this.save();
    },

    delete(id) {
        this.records = this.records.filter(r => r.id !== id);
        this.save();
    },

    get(id) {
        return this.records.find(r => r.id === id);
    }
};

// 提示词模板
const Prompts = {
    // 第一部分：基础信息查询
    basic(stockCode) {
        return `请扮演一名资深中国A股分析师。请为我全面梳理【${stockCode}】这家公司的基本信息。请按以下结构化格式回复：

公司概况： 主营业务、核心产品/服务、市场地位（龙头/挑战者/细分领域冠军）。

所属行业： 行业名称、当前所处的周期阶段（导入期/成长期/成熟期/衰退期）、主要的行业驱动因素和政策影响（如"双碳"、国产替代、消费升级等）。

股权与治理： 实际控制人性质（国资/民营/外资）、近期有无重大股权变动或管理层变动。

关键财务指标（请使用最新一期财报数据，并注明数据时点）：

盈利能力： 毛利率、净利率、ROE（净资产收益率）。

成长能力： 营收增长率、净利润增��率。

健康状况： 资产负债率、经营性现金流净额。

估值水平： 当前PE（市盈率）、PB（市净率），及其所处历史分位数和行业对比。

初步风险提示： 基于以上信息，列出2-3项你认为最需要关注的风险点。`;
    },

    // 第二部分：深度多维度分析
    deep(stockCode) {
        return `现在，请对【${stockCode}】进行深度多维度分析，包括以下三个模块：

【模块A：行业趋势与竞争格局分析】
中长期趋势： 影响本行业未来3-5年的核心宏观趋势、技术变革（如AI、新能源技术）、监管政策与产业规划是什么？

竞争格局（波特五力模型简化版）：
- 行业集中度是在提升还是分散？【该公司】的市占率变化趋势如何？
- 主要竞争对手是谁？与【该公司】相比，各自的优劣势是什么（从产品、渠道、成本、技术等方面比较）？
- 下游客户/上游供应商的议价能力有何变化？

行业催化剂与风险： 未来半年到一年，可能刺激或压制行业表现的潜在事件有哪些？（如重要展会、新品发布周期、政策节点、原材料价格拐点等）

【模块B：财报与财务质量深度剖析】
收入质量： 收入增长是源于销量提升、价格提升还是新业务？主营业务收入占比是否稳定？

利润质量： 净利润与经营性现金流的匹配程度如何？是否存在大额的非经常性损益（如政府补助、资产处置）扭曲了真实利润？

资产健康度： 存货和应收账款的增长是否快于营收增长？这可能预示什么风险？

资本开支与扩张： 公司正在大幅投资什么项目？这与公司宣称的战略方向是否一致？未来能否转化为产能和利润？

关键财务假设： 基于当前数据，对公司未来两年的营收和利润增长率做一个情景分析（乐观/中性/悲观），并说明你的核心假设。

【模块C：个股事件与产品周期解读】
重大事件： 有无定增、回购、股权激励、重大合同中标、子公司分拆上市、法律诉讼等事件？请解读其对公司基本面、财务和股东利益的具体影响。

产品/技术周期： 公司是否处于重磅新产品的发布前、放量期或成熟期？研发投入是否有突破性进展？产品的生命周期位置如何？

市场情绪与舆情： 近期券商研究报告的普遍观点是什么（看多/看空）？主流投资者社区的热点话题是围绕什么？注意区分事实与噪音。`;
    },

    // 第三部分：投资建议
    advice(stockCode) {
        return `基于之前所有关于【${stockCode}】的分析（行业、财务、事件等），请以专业投资顾问的身份，为我提供一份结构化的投资建议报告。请严格遵循以下格式：

股票名称与代码：

核心投资逻辑（一句话概括）：

多维分析摘要：

行业层面： （机会与风险）

公司财务层面： （优势与隐患）

事件与周期层面： （近期催化剂与不确定性）

投资建议与操作策略：

长期（1年以上）观点： 【看多/中性/看空】。核心依据是什么？

中期（3-12个月）观点： 【看多/中性/看空】。需要跟踪哪些关键指标或事件来验证判断？

短期（1-3个月）交易性机会/风险： 基于市场情绪、技术面或事件催化，指出可能的交易窗口或需要回避的风险时段。

关键跟踪变量与风险警示：

列出未来需要密切关注的3-5个数据或事件（如：每月销量数据、季度毛利率、某项政策落地、竞争对手新品效果）。

重申最主要的2-3项下行风险（如：宏观经济下行超预期、技术路线颠覆、管理层决策失误等）。

免责声明： 本分析基于公开信息，不构成任何投资推荐。市场有风险，投资需谨慎。`;
    }
};

// API调用
async function callAI(prompt) {
    if (!Config.isValid()) {
        throw new Error('请先配置API地址和密钥');
    }

    try {
        console.log('正在调用API:', Config.apiUrl);
        console.log('使用模型:', Config.modelName);

        const response = await fetch(Config.apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${Config.apiKey}`
            },
            body: JSON.stringify({
                model: Config.modelName,
                messages: [
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7,
                stream: false
            })
        });

        console.log('API响应状态:', response.status);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('API错误响应:', errorData);
            throw new Error(errorData.error?.message || errorData.message || `API调用失败: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        console.log('API响应数据:', data);

        // 兼容不同的响应格式
        if (data.choices && data.choices[0] && data.choices[0].message) {
            return data.choices[0].message.content;
        } else if (data.content) {
            return data.content;
        } else if (data.message) {
            return data.message;
        } else {
            throw new Error('无法解析API响应格式');
        }
    } catch (error) {
        console.error('API调用异常:', error);
        throw new Error(`API调用失败: ${error.message}`);
    }
}

// UI控制器
const UI = {
    // 显示配置状态
    showConfigStatus(message, type = 'success') {
        const statusEl = document.getElementById('configStatus');
        statusEl.textContent = message;
        statusEl.className = `config-status ${type}`;
        setTimeout(() => {
            statusEl.className = 'config-status';
        }, 3000);
    },

    // 更新进度条
    updateProgress(percent, text) {
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');
        progressBar.style.width = `${percent}%`;
        progressText.textContent = text;
    },

    // 显示结果
    showResults() {
        document.getElementById('progressSection').style.display = 'none';
        document.getElementById('resultsSection').style.display = 'block';
    },

    // 渲染历史记录
    renderHistory() {
        const historyList = document.getElementById('historyList');

        if (History.records.length === 0) {
            historyList.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon">📭</span>
                    <p>暂无历史记录</p>
                </div>
            `;
            return;
        }

        historyList.innerHTML = History.records.map(record => `
            <div class="glass-card history-item" data-id="${record.id}">
                <div class="history-item-header">
                    <span class="history-stock-name">${record.stockCode}</span>
                    <span class="history-date">${new Date(record.timestamp).toLocaleString('zh-CN')}</span>
                </div>
                <div class="history-preview">${record.basicInfo.substring(0, 100)}...</div>
            </div>
        `).join('');

        // 添加点击事件
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const id = item.dataset.id;
                const record = History.get(id);
                if (record) {
                    this.showHistoryModal(record);
                }
            });
        });
    },

    // 显示历史详情弹窗
    showHistoryModal(record) {
        const modal = document.getElementById('historyModal');
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');

        modalTitle.textContent = record.stockCode;
        modalBody.innerHTML = `
            <div class="result-card">
                <h4>基础信息分析</h4>
                <div>${this.formatContent(record.basicInfo)}</div>
            </div>
            <div class="result-card">
                <h4>深度多维度分析</h4>
                <div>${this.formatContent(record.deepAnalysis)}</div>
            </div>
            <div class="result-card">
                <h4>投资建议报告</h4>
                <div>${this.formatContent(record.investmentAdvice)}</div>
            </div>
        `;

        modal.style.display = 'flex';

        // 导出按钮事件
        document.getElementById('exportModalBtn').onclick = () => {
            this.exportRecord(record);
        };
    },

    // 格式化内容
    formatContent(content) {
        return content
            .replace(/\n/g, '<br>')
            .replace(/【(.*?)】/g, '<strong>$1</strong>')
            .replace(/（(.*?)）/g, '<small>($1)</small>');
    },

    // 导出记录
    exportRecord(record) {
        const content = `
股票代码：${record.stockCode}
分析时间：${new Date(record.timestamp).toLocaleString('zh-CN')}

================================
第一部分：基础信息分析
================================
${record.basicInfo}

================================
第二部分：深度多维度分析
================================
${record.deepAnalysis}

================================
第三部分：投资建议报告
================================
${record.investmentAdvice}
        `;

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `股票分析_${record.stockCode}_${new Date(record.timestamp).toISOString().slice(0, 10)}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    },

    // 复制到剪贴板
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showConfigStatus('已复制到剪贴板', 'success');
        } catch (error) {
            // 降级方案
            const textarea = document.createElement('textarea');
            textarea.value = text;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            this.showConfigStatus('已复制到剪贴板', 'success');
        }
    }
};

// 主分析逻辑
let currentAnalysis = null;

async function analyzeStock(stockCode) {
    // 显示进度
    document.getElementById('progressSection').style.display = 'block';
    document.getElementById('resultsSection').style.display = 'none';

    try {
        // 第一步：基础信息分析
        UI.updateProgress(10, '正在获取基础信息...');
        const basicInfo = await callAI(Prompts.basic(stockCode));
        document.getElementById('basicInfo').innerHTML = UI.formatContent(basicInfo);

        // 第二步：深度分析
        UI.updateProgress(50, '正在进行深度多维度分析...');
        const deepAnalysis = await callAI(Prompts.deep(stockCode));
        document.getElementById('deepAnalysis').innerHTML = UI.formatContent(deepAnalysis);

        // 第三步：投资建议
        UI.updateProgress(80, '正在生成投资建议...');
        const investmentAdvice = await callAI(Prompts.advice(stockCode));
        document.getElementById('investmentAdvice').innerHTML = UI.formatContent(investmentAdvice);

        UI.updateProgress(100, '分析完成！');

        // 保存当前分析
        currentAnalysis = {
            id: Date.now().toString(),
            stockCode,
            timestamp: Date.now(),
            basicInfo,
            deepAnalysis,
            investmentAdvice
        };

        setTimeout(() => {
            UI.showResults();
        }, 500);

    } catch (error) {
        UI.updateProgress(0, '分析失败');
        UI.showConfigStatus(error.message, 'error');
        document.getElementById('progressSection').style.display = 'none';
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    // 加载配置和历史
    Config.load();
    History.load();

    // 填充配置表单
    document.getElementById('apiUrl').value = Config.apiUrl;
    document.getElementById('apiKey').value = Config.apiKey;
    document.getElementById('modelName').value = Config.modelName;

    // 渲染历史记录
    UI.renderHistory();

    // 标签页切换
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;

            // 更新按钮状态
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // 更新内容显示
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(`${tab}-tab`).classList.add('active');

            // 如果切换到历史页面，重新渲染
            if (tab === 'history') {
                UI.renderHistory();
            }
        });
    });

    // 分析按钮
    document.getElementById('analyzeBtn').addEventListener('click', () => {
        const stockCode = document.getElementById('stockCode').value.trim();
        if (!stockCode) {
            UI.showConfigStatus('请输入股票代码或名称', 'error');
            return;
        }

        if (!Config.isValid()) {
            UI.showConfigStatus('请先在设置中配置API地址和密钥', 'error');
            return;
        }

        analyzeStock(stockCode);
    });

    // 示例按钮
    document.querySelectorAll('.example-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('stockCode').value = btn.dataset.code;
        });
    });

    // 保存配置
    document.getElementById('saveSettingsBtn').addEventListener('click', () => {
        Config.apiUrl = document.getElementById('apiUrl').value.trim();
        Config.apiKey = document.getElementById('apiKey').value.trim();
        Config.modelName = document.getElementById('modelName').value.trim() || 'deepseek-chat';

        if (!Config.apiUrl || !Config.apiKey) {
            UI.showConfigStatus('请填写完整的API配置', 'error');
            return;
        }

        Config.save();
        UI.showConfigStatus('配置已保存', 'success');
    });

    // 测试API连接
    document.getElementById('testApiBtn').addEventListener('click', async () => {
        const apiUrl = document.getElementById('apiUrl').value.trim();
        const apiKey = document.getElementById('apiKey').value.trim();

        if (!apiUrl || !apiKey) {
            UI.showConfigStatus('请先填写API配置', 'error');
            return;
        }

        try {
            UI.showConfigStatus('正在测试连接...', 'success');
            const testPrompt = '请简单回复"连接成功"';
            await callAI(testPrompt);
            UI.showConfigStatus('API连接测试成功！', 'success');
        } catch (error) {
            UI.showConfigStatus(`连接失败: ${error.message}`, 'error');
        }
    });

    // 保存到历史
    document.getElementById('saveBtn').addEventListener('click', () => {
        if (currentAnalysis) {
            History.add(currentAnalysis);
            UI.showConfigStatus('已保存到历史记录', 'success');
        }
    });

    // 重新分析
    document.getElementById('newAnalyzeBtn').addEventListener('click', () => {
        document.getElementById('stockCode').value = '';
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('stockCode').focus();
    });

    // 清空历史
    document.getElementById('clearHistoryBtn').addEventListener('click', () => {
        if (confirm('确定要清空所有历史记录吗？')) {
            History.clear();
            UI.renderHistory();
            UI.showConfigStatus('历史记录已清空', 'success');
        }
    });

    // 关闭弹窗
    document.getElementById('closeModalBtn').addEventListener('click', () => {
        document.getElementById('historyModal').style.display = 'none';
    });

    // 点击弹窗外部关闭
    document.getElementById('historyModal').addEventListener('click', (e) => {
        if (e.target.id === 'historyModal') {
            document.getElementById('historyModal').style.display = 'none';
        }
    });

    // 复制按钮
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.target;
            const content = document.getElementById(targetId).innerText;
            UI.copyToClipboard(content);
        });
    });

    // 回车键触发分析
    document.getElementById('stockCode').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('analyzeBtn').click();
        }
    });
});
