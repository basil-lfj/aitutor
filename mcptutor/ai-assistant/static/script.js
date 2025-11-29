// DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// 应用初始化
function initializeApp() {
    initializeNavigation();
    initializeChat();
    initializeFileManagement();
    initializeSettings();
    initializeMonitor();
    initializeHistory();
    initializeResponsive();
}

// 导航功能初始化
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const contentSections = document.querySelectorAll('.content-section');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            
            // 更新导航状态
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // 切换内容区域
            contentSections.forEach(section => {
                section.classList.remove('active');
                if (section.id === targetTab) {
                    section.classList.add('active');
                }
            });
        });
    });
}

// 聊天功能初始化
function initializeChat() {
    const chatInput = document.querySelector('.chat-input textarea');
    const sendBtn = document.querySelector('.send-btn');
    const chatMessages = document.querySelector('.chat-messages');
    
    // 自动调整输入框高度
    chatInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 120) + 'px';
    });
    
    // 发送消息
    function sendMessage() {
        const message = chatInput.value.trim();
        if (!message) return;
        
        // 添加用户消息
        addUserMessage(message);
        
        // 清空输入框
        chatInput.value = '';
        chatInput.style.height = 'auto';
        
        // 显示打字指示器
        addAiMessage(getTypingIndicator());
        
        // 调用真实API
        callAiAPI(message)
            .then(response => {
                removeTypingIndicator();
                addAiMessage(response);
            })
            .catch(error => {
                removeTypingIndicator();
                addAiMessage('抱歉，连接AI服务时出现问题。请稍后再试。');
                console.error('API调用错误:', error);
            });
    }
    
    // 发送按钮点击事件
    sendBtn.addEventListener('click', sendMessage);
    
    // 回车发送消息
    chatInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // 文件上传
    const uploadBtn = document.querySelector('.input-actions .btn-icon:first-child');
    uploadBtn.addEventListener('click', function() {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.onchange = function(e) {
            const files = Array.from(e.target.files);
            files.forEach(file => {
                addUserMessage(`📎 ${file.name} (${formatFileSize(file.size)})`);
            });
        };
        input.click();
    });
    
    // 语音输入
    const voiceBtn = document.querySelector('.input-actions .btn-icon:nth-child(2)');
    let isRecording = false;
    voiceBtn.addEventListener('click', function() {
        if (!isRecording) {
            this.classList.add('recording');
            this.querySelector('i').className = 'ri-stop-circle-line';
            isRecording = true;
            // 这里可以集成语音识别API
        } else {
            this.classList.remove('recording');
            this.querySelector('i').className = 'ri-mic-line';
            isRecording = false;
        }
    });
}

// 添加用户消息
function addUserMessage(text) {
    const chatMessages = document.querySelector('.chat-messages');
    const messageTime = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    
    const messageHtml = `
        <div class="message user-message">
            <div class="message-avatar">
                <i class="ri-user-3-fill"></i>
            </div>
            <div class="message-content">
                <div class="message-text">${escapeHtml(text)}</div>
                <div class="message-time">${messageTime}</div>
            </div>
        </div>
    `;
    
    chatMessages.insertAdjacentHTML('beforeend', messageHtml);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 添加AI消息
function addAiMessage(text) {
    const chatMessages = document.querySelector('.chat-messages');
    const messageTime = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    
    // 解析Markdown并渲染数学公式
    const processedText = processMessageContent(text);
    
    const messageHtml = `
        <div class="message ai-message">
            <div class="message-avatar">
                <i class="ri-robot-2-fill"></i>
            </div>
            <div class="message-content">
                <div class="message-text markdown-body">${processedText}</div>
                <div class="message-time">${messageTime}</div>
            </div>
        </div>
    `;
    
    chatMessages.insertAdjacentHTML('beforeend', messageHtml);
    
    // 渲染数学公式
    renderMathInElement(chatMessages.lastElementChild.querySelector('.message-text'));
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 获取打字指示器
function getTypingIndicator() {
    return '<span class="typing-indicator"><span></span><span></span><span></span></span>';
}

// 移除打字指示器
function removeTypingIndicator() {
    const typingIndicator = document.querySelector('.typing-indicator');
    if (typingIndicator) {
        typingIndicator.closest('.message').remove();
    }
}

// 调用AI API
async function callAiAPI(message) {
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            return data.response;
        } else {
            throw new Error(data.error || '未知错误');
        }
    } catch (error) {
        console.error('API调用失败:', error);
        throw error;
    }
}

// 文件管理功能初始化
function initializeFileManagement() {
    // 文件项点击事件
    const fileItems = document.querySelectorAll('.file-item');
    fileItems.forEach(item => {
        item.addEventListener('click', function(e) {
            if (e.target.closest('.file-actions')) return;
            
            // 移除其他选中状态
            fileItems.forEach(f => f.classList.remove('selected'));
            // 添加选中状态
            this.classList.add('selected');
        });
    });
    
    // 文件操作按钮
    const fileActions = document.querySelectorAll('.file-actions .btn-icon');
    fileActions.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const action = this.getAttribute('title');
            const fileName = this.closest('.file-item').querySelector('.file-name').textContent;
            
            switch(action) {
                case '预览':
                    previewFile(fileName);
                    break;
                case '编辑':
                    editFile(fileName);
                    break;
                case '下载':
                    downloadFile(fileName);
                    break;
                case '删除':
                    deleteFile(fileName);
                    break;
                case '重命名':
                    renameFile(fileName);
                    break;
            }
        });
    });
    
    // 文件夹树点击事件
    const treeItems = document.querySelectorAll('.tree-item-content');
    treeItems.forEach(item => {
        item.addEventListener('click', function() {
            const parent = this.closest('.tree-item');
            const isExpanded = parent.classList.contains('expanded');
            
            // 切换展开状态
            parent.classList.toggle('expanded');
            
            // 更新图标
            const icon = this.querySelector('i');
            if (isExpanded) {
                icon.className = 'ri-folder-line';
            } else {
                icon.className = 'ri-folder-open-line';
            }
        });
    });
    
    // 视图切换
    const viewToggleBtns = document.querySelectorAll('.view-toggle .btn-icon');
    viewToggleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            viewToggleBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const view = this.getAttribute('title');
            const filesList = document.querySelector('.files-list');
            
            if (view === '网格视图') {
                filesList.classList.add('grid-view');
            } else {
                filesList.classList.remove('grid-view');
            }
        });
    });
    
    // 搜索功能
    const searchInput = document.querySelector('.search-box input');
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        const fileItems = document.querySelectorAll('.file-item');
        
        fileItems.forEach(item => {
            const fileName = item.querySelector('.file-name').textContent.toLowerCase();
            if (fileName.includes(searchTerm)) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    });
}

// 设置功能初始化
function initializeSettings() {
    // 设置导航
    const settingsNavItems = document.querySelectorAll('.settings-nav-item');
    const settingsPanels = document.querySelectorAll('.settings-panel');
    
    settingsNavItems.forEach(item => {
        item.addEventListener('click', function() {
            const targetPanel = this.getAttribute('data-settings-tab');
            
            // 更新导航状态
            settingsNavItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // 切换面板
            settingsPanels.forEach(panel => {
                panel.classList.remove('active');
                if (panel.id === targetPanel) {
                    panel.classList.add('active');
                }
            });
        });
    });
    
    // 主题选择
    const themeOptions = document.querySelectorAll('.theme-option');
    themeOptions.forEach(option => {
        option.addEventListener('click', function() {
            themeOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            
            const theme = this.querySelector('span').textContent;
            applyTheme(theme);
        });
    });
    
    // 字体大小调整
    const fontControls = document.querySelectorAll('.font-size-controls .btn-icon');
    const fontSizeValue = document.querySelector('.font-size-value');
    let currentFontSize = 14;
    
    fontControls[0].addEventListener('click', function() {
        if (currentFontSize > 12) {
            currentFontSize--;
            fontSizeValue.textContent = currentFontSize + 'px';
            updateFontSize(currentFontSize);
        }
    });
    
    fontControls[1].addEventListener('click', function() {
        if (currentFontSize < 18) {
            currentFontSize++;
            fontSizeValue.textContent = currentFontSize + 'px';
            updateFontSize(currentFontSize);
        }
    });
    
    // 滑块值更新
    const slider = document.querySelector('input[type="range"]');
    const sliderValue = document.querySelector('.slider-value');
    
    if (slider && sliderValue) {
        slider.addEventListener('input', function() {
            const value = this.value / 100;
            sliderValue.textContent = value.toFixed(1);
        });
    }
    
    // 保存设置按钮
    const saveBtn = document.querySelector('.settings-footer .btn-primary');
    saveBtn.addEventListener('click', function() {
        // 显示保存成功提示
        showNotification('设置已保存', 'success');
    });
}

// 监控功能初始化
function initializeMonitor() {
    // 刷新按钮
    const refreshBtn = document.querySelector('.section-header .btn-icon[title="刷新"]');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            this.style.animation = 'spin 1s linear';
            setTimeout(() => {
                this.style.animation = '';
                updateMonitorData();
                showNotification('监控数据已更新', 'success');
            }, 1000);
        });
    }
    
    // 全屏按钮
    const fullscreenBtn = document.querySelector('.section-header .btn-icon[title="全屏"]');
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', function() {
            const monitorSection = document.getElementById('monitor');
            
            if (!document.fullscreenElement) {
                monitorSection.requestFullscreen();
                this.querySelector('i').className = 'ri-fullscreen-exit-line';
            } else {
                document.exitFullscreen();
                this.querySelector('i').className = 'ri-fullscreen-line';
            }
        });
    }
    
    // 模拟实时数据更新
    setInterval(updateMonitorData, 5000);
}

// 历史记录功能初始化
function initializeHistory() {
    // 筛选功能
    const filterSelects = document.querySelectorAll('.filter-group select');
    filterSelects.forEach(select => {
        select.addEventListener('change', function() {
            filterHistory();
        });
    });
    
    // 收藏按钮
    const favoriteBtns = document.querySelectorAll('.history-actions .btn-icon[title="收藏"]');
    favoriteBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const icon = this.querySelector('i');
            if (icon.classList.contains('ri-star-line')) {
                icon.className = 'ri-star-fill';
                showNotification('已添加到收藏', 'success');
            } else {
                icon.className = 'ri-star-line';
                showNotification('已取消收藏', 'info');
            }
        });
    });
    
    // 查看详情按钮
    const viewBtns = document.querySelectorAll('.history-actions .btn-icon[title="查看详情"]');
    viewBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const historyItem = this.closest('.history-item');
            const title = historyItem.querySelector('.history-title').textContent;
            showHistoryDetail(title);
        });
    });
}

// 响应式功能初始化
function initializeResponsive() {
    // 移动端侧边栏切换
    const sidebar = document.querySelector('.sidebar');
    let sidebarCollapsed = false;
    
    // 检查屏幕宽度
    function checkScreenWidth() {
        if (window.innerWidth <= 768) {
            sidebar.classList.add('collapsed');
            sidebarCollapsed = true;
        } else {
            sidebar.classList.remove('collapsed');
            sidebarCollapsed = false;
        }
    }
    
    // 初始检查
    checkScreenWidth();
    
    // 窗口大小改变时检查
    window.addEventListener('resize', checkScreenWidth);
}

// 工具函数
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="ri-${getNotificationIcon(type)}-line"></i>
            <span>${message}</span>
        </div>
    `;
    
    // 添加样式
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--white);
        padding: 1rem 1.5rem;
        border-radius: var(--radius-lg);
        box-shadow: var(--shadow-lg);
        z-index: 1000;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        min-width: 300px;
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `;
    
    // 添加到页面
    document.body.appendChild(notification);
    
    // 显示动画
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // 自动隐藏
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'checkbox-circle',
        'error': 'error-warning',
        'warning': 'alert',
        'info': 'information'
    };
    return icons[type] || 'information';
}

function applyTheme(theme) {
    const root = document.documentElement;
    
    switch(theme) {
        case '深色':
            // 实现深色主题
            root.style.setProperty('--gray-50', '#1F2937');
            root.style.setProperty('--gray-100', '#374151');
            root.style.setProperty('--gray-900', '#F9FAFB');
            break;
        case '浅色':
            // 恢复浅色主题
            root.style.setProperty('--gray-50', '#F9FAFB');
            root.style.setProperty('--gray-100', '#F3F4F6');
            root.style.setProperty('--gray-900', '#111827');
            break;
        case '跟随系统':
            // 检测系统主题
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                applyTheme('深色');
            } else {
                applyTheme('浅色');
            }
            break;
    }
}

function updateFontSize(size) {
    document.documentElement.style.setProperty('--base-font-size', size + 'px');
}

function updateMonitorData() {
    // 更新CPU使用率
    const cpuValue = Math.floor(Math.random() * 40) + 30;
    const cpuProgress = document.querySelector('.resource-item:nth-child(1) .progress');
    const cpuValueText = document.querySelector('.resource-item:nth-child(1) .resource-value');
    
    if (cpuProgress && cpuValueText) {
        cpuProgress.style.width = cpuValue + '%';
        cpuValueText.textContent = cpuValue + '%';
    }
    
    // 更新内存使用率
    const memoryValue = Math.floor(Math.random() * 30) + 50;
    const memoryProgress = document.querySelector('.resource-item:nth-child(2) .progress');
    const memoryValueText = document.querySelector('.resource-item:nth-child(2) .resource-value');
    
    if (memoryProgress && memoryValueText) {
        memoryProgress.style.width = memoryValue + '%';
        memoryValueText.textContent = memoryValue + '%';
    }
    
    // 更新磁盘使用率
    const diskValue = Math.floor(Math.random() * 20) + 25;
    const diskProgress = document.querySelector('.resource-item:nth-child(3) .progress');
    const diskValueText = document.querySelector('.resource-item:nth-child(3) .resource-value');
    
    if (diskProgress && diskValueText) {
        diskProgress.style.width = diskValue + '%';
        diskValueText.textContent = diskValue + '%';
    }
}

function filterHistory() {
    // 实现历史记录筛选逻辑
    const timeFilter = document.querySelector('.filter-group:nth-child(1) select').value;
    const typeFilter = document.querySelector('.filter-group:nth-child(2) select').value;
    
    // 这里可以根据筛选条件过滤历史记录
    console.log('筛选历史记录:', { timeFilter, typeFilter });
}

function showHistoryDetail(title) {
    // 显示历史记录详情
    showNotification(`查看详情: ${title}`, 'info');
}

// 文件操作函数
function previewFile(fileName) {
    showNotification(`预览文件: ${fileName}`, 'info');
}

function editFile(fileName) {
    showNotification(`编辑文件: ${fileName}`, 'info');
}

function downloadFile(fileName) {
    showNotification(`下载文件: ${fileName}`, 'success');
}

function deleteFile(fileName) {
    if (confirm(`确定要删除文件 "${fileName}" 吗？`)) {
        showNotification(`已删除文件: ${fileName}`, 'success');
    }
}

function renameFile(fileName) {
    const newName = prompt('请输入新的文件名:', fileName);
    if (newName && newName !== fileName) {
        showNotification(`文件已重命名为: ${newName}`, 'success');
    }
}

// 添加CSS动画样式
const style = document.createElement('style');
style.textContent = `
    .typing-indicator {
        display: inline-flex;
        align-items: center;
        gap: 4px;
    }
    
    .typing-indicator span {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background-color: var(--gray-400);
        animation: typing 1.4s infinite;
    }
    
    .typing-indicator span:nth-child(2) {
        animation-delay: 0.2s;
    }
    
    .typing-indicator span:nth-child(3) {
        animation-delay: 0.4s;
    }
    
    @keyframes typing {
        0%, 60%, 100% {
            transform: translateY(0);
        }
        30% {
            transform: translateY(-10px);
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }
    
    .notification-content i {
        font-size: 1.25rem;
    }
    
    .notification-success {
        border-left: 4px solid var(--success-color);
    }
    
    .notification-success i {
        color: var(--success-color);
    }
    
    .notification-error {
        border-left: 4px solid var(--error-color);
    }
    
    .notification-error i {
        color: var(--error-color);
    }
    
    .notification-warning {
        border-left: 4px solid var(--warning-color);
    }
    
    .notification-warning i {
        color: var(--warning-color);
    }
    
    .notification-info {
        border-left: 4px solid var(--info-color);
    }
    
    .notification-info i {
        color: var(--info-color);
    }
    
    .recording {
        color: var(--error-color) !important;
        animation: pulse 1.5s infinite;
    }
    
    .file-item.selected {
        background: var(--gray-50);
        border-left: 3px solid var(--primary-color);
    }
    
    .files-list.grid-view {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 1rem;
        padding: 1rem;
    }
    
    .files-list.grid-view .file-item {
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 1rem;
    }
    
    .files-list.grid-view .file-icon {
        width: 60px;
        height: 60px;
        font-size: 2rem;
        margin-bottom: 0.5rem;
    }
    
    .files-list.grid-view .file-actions {
        width: 100%;
        justify-content: center;
        opacity: 1;
        margin-top: 0.5rem;
    }
    
    .sidebar.collapsed {
        width: 60px;
    }
    
    .sidebar.collapsed .logo span,
    .sidebar.collapsed .nav-item span,
    .sidebar.collapsed .user-info {
        display: none;
    }
    
    .sidebar.collapsed .nav-item {
        justify-content: center;
        padding: 0.875rem;
    }
    
    .sidebar.collapsed .nav-item.active::before {
        display: none;
    }
`;
document.head.appendChild(style);
// 处理消息内容：Markdown解析和数学公式渲染
function processMessageContent(text) {
    if (typeof marked === 'undefined') {
        // 如果marked库未加载，返回原文本
        return escapeHtml(text);
    }
    
    // 配置marked选项
    marked.setOptions({
        breaks: true,
        gfm: true,
        sanitize: false,
        highlight: function(code, lang) {
            // 简单的代码高亮，可以替换为更强大的高亮库
            return `<pre><code class="hljs">${escapeHtml(code)}</code></pre>`;
        }
    });
    
    // 解析Markdown
    let html = marked.parse(text);
    
    return html;
}

// 渲染数学公式
function renderMathInElement(element) {
    if (typeof katex === 'undefined' || typeof renderMathInElement === 'undefined') {
        return;
    }
    
    try {
        // 渲染数学公式
        renderMathInElement(element, {
            delimiters: [
                {left: '$$', right: '$$', display: true},  // 块级公式
                {left: '$', right: '$', display: false}     // 行内公式
            ],
            throwOnError: false
        });
    } catch (error) {
        console.error('数学公式渲染错误:', error);
    }
}

// 检查库是否加载完成
function waitForLibraries() {
    return new Promise((resolve) => {
        const checkLibraries = () => {
            if (typeof marked !== 'undefined' && 
                typeof katex !== 'undefined' && 
                typeof renderMathInElement !== 'undefined') {
                resolve();
            } else {
                setTimeout(checkLibraries, 100);
            }
        };
        checkLibraries();
    });
}

// 页面加载完成后检查库
document.addEventListener('DOMContentLoaded', function() {
    waitForLibraries().then(() => {
        console.log('Markdown和数学公式库已加载完成');
    });
});