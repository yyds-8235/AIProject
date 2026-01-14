import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import {
  Cpu, Database, Zap, Server, Filter, X,
  MoreVertical, Settings, Menu, User, Bell, HelpCircle,
  Moon, Sun, Upload, Download, Play, PauseCircle,
  FileText, Code, Database as DatabaseIcon, Network,
  ChevronRight, RefreshCw, PlusCircle, Save, Trash2,
  Share2, GitBranch, Layers, BarChart as BarChartIcon, CheckCircle, LogOut, Loader2, Eye, Activity
} from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer
} from 'recharts';
import { useAuth } from '@/contexts/authContext';
import { useNavigate } from 'react-router-dom';
import '@/style/Layout.css';
import '@/style/BusinessManagementModule.css';

// 静态模拟数据（仅用于初始化）
const initialTrainingJobs = [
  { id: 1, name: "resnet-finetune-001", status: "运行中", progress: 65, duration: "5h 30m", type: "模型微调", model: "DeepSeek-V3.1" },
  { id: 2, name: "bert-training-002", status: "运行中", progress: 42, duration: "8h 15m", type: "模型训练", model: "Kimi-K2" },
  { id: 3, name: "gpt2-finetune-003", status: "已完成", progress: 100, duration: "12h 45m", type: "模型微调", model: "Qwen-3" },
  { id: 4, name: "cnn-training-004", status: "已失败", progress: 25, duration: "3h 20m", type: "模型训练", model: "Doubao" },
  { id: 5, name: "rnn-test-005", status: "等待中", progress: 0, duration: "0h 0m", type: "测试", model: "Qwen-Plus" },
  { id: 6, name: "yolo-detection-006", status: "运行中", progress: 78, duration: "6h 20m", type: "目标检测", model: "DeepSeek-R1" },
  { id: 7, name: "transformer-nlp-007", status: "已完成", progress: 100, duration: "15h 10m", type: "模型训练", model: "GLM-4.7" },
];

const initialInferenceServices = [
  { id: 1, name: "text-generation-service", status: "运行中", requests: 1256, latency: "120ms", uptime: "30天", endpoint: "http://infer.example.com/text-gen" },
  { id: 2, name: "image-classification-service", status: "运行中", requests: 842, latency: "85ms", uptime: "15天", endpoint: "http://infer.example.com/image-cls" },
  { id: 3, name: "speech-recognition-service", status: "已停止", requests: 0, latency: "0ms", uptime: "10天", endpoint: "http://infer.example.com/speech" },
  { id: 4, name: "sentiment-analysis-service", status: "运行中", requests: 2341, latency: "95ms", uptime: "45天", endpoint: "http://infer.example.com/sentiment" },
  { id: 5, name: "object-detection-service", status: "运行中", requests: 1567, latency: "150ms", uptime: "22天", endpoint: "http://infer.example.com/object-det" },
  { id: 6, name: "translation-service", status: "已停止", requests: 0, latency: "0ms", uptime: "8天", endpoint: "http://infer.example.com/translate" },
  { id: 7, name: "recommendation-service", status: "运行中", requests: 3892, latency: "65ms", uptime: "60天", endpoint: "http://infer.example.com/recommend" },
];

const largeModelUsageData = [
  { name: 'DeepSeek-V3.1', value: 30 },
  { name: 'Doubao', value: 25 },
  { name: 'Kimi-K2', value: 20 },
  { name: 'GLM-4.7', value: 15 },
  { name: 'Qwen-3', value: 10 },
];

const modelTypesData = [
  { name: 'CV模型', value: 38 },
  { name: 'NLP模型', value: 42 },
  { name: '语音模型', value: 12 },
  { name: '多模态', value: 8 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const detectionResultData = [
  { category: "水果", item: "苹果", count: 12, confidence: "98.5%" },
  { category: "水果", item: "香蕉", count: 8, confidence: "96.2%" },
  { category: "水果", item: "橘子", count: 15, confidence: "95.8%" },
  { category: "动物", item: "猫", count: 3, confidence: "99.1%" },
  { category: "动物", item: "狗", count: 5, confidence: "97.8%" },
  { category: "交通工具", item: "汽车", count: 24, confidence: "99.5%" },
  { category: "交通工具", item: "自行车", count: 7, confidence: "94.2%" },
];

export default function BusinessManagementModule() {
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // 可变数据状态
  const [trainingJobs, setTrainingJobs] = useState(initialTrainingJobs);
  const [inferenceServices, setInferenceServices] = useState(initialInferenceServices);

  // Time range state for charts
  const [largeModelTimeRange, setLargeModelTimeRange] = useState('month');
  const [modelTypeTimeRange, setModelTypeTimeRange] = useState('month');

  // Pagination for training jobs
  const [trainingCurrentPage, setTrainingCurrentPage] = useState(1);
  const trainingItemsPerPage = 5;
  const trainingTotalPages = Math.ceil(trainingJobs.length / trainingItemsPerPage);
  const currentTrainingJobs = trainingJobs.slice(
    (trainingCurrentPage - 1) * trainingItemsPerPage,
    trainingCurrentPage * trainingItemsPerPage
  );

  const handleTrainingPageChange = (page: number) => {
    if (page >= 1 && page <= trainingTotalPages) {
      setTrainingCurrentPage(page);
    }
  };

  // Pagination for inference services
  const [inferenceCurrentPage, setInferenceCurrentPage] = useState(1);
  const inferenceItemsPerPage = 5;
  const inferenceTotalPages = Math.ceil(inferenceServices.length / inferenceItemsPerPage);
  const currentInferenceServices = inferenceServices.slice(
    (inferenceCurrentPage - 1) * inferenceItemsPerPage,
    inferenceCurrentPage * inferenceItemsPerPage
  );

  const handleInferencePageChange = (page: number) => {
    if (page >= 1 && page <= inferenceTotalPages) {
      setInferenceCurrentPage(page);
    }
  };

  // 创建任务/服务弹窗状态
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [isCreateServiceOpen, setIsCreateServiceOpen] = useState(false);
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [selectedJobForResult, setSelectedJobForResult] = useState<any>(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);

  // Simulate analysis progress
  useEffect(() => {
    if (isResultModalOpen && analysisProgress < 100) {
      const timer = setTimeout(() => {
        setAnalysisProgress(prev => {
          const next = prev + Math.floor(Math.random()) + 1;
          return next > 100 ? 100 : next;
        });
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isResultModalOpen, analysisProgress]);

  // 新建任务表单状态
  const [newTask, setNewTask] = useState({
    name: "",
    type: "模型微调",
    model: "",
  });

  // 新建服务表单状态
  const [newService, setNewService] = useState({
    name: "",
    status: "运行中",
    requests: 0,
    latency: "0ms",
    uptime: "0天",
    endpoint: "",
  });

  const handleCreateTask = () => {
    const id = Math.max(...trainingJobs.map(j => j.id)) + 1;
    const task = {
      id,
      name: newTask.name || `task-${id}`,
      status: "运行中",
      progress: 0,
      duration: "0h 0m",
      type: newTask.type,
      model: newTask.model || "未知模型",
    };
    setTrainingJobs([...trainingJobs, task]);
    setIsCreateTaskOpen(false);
    setNewTask({ name: "", type: "模型微调", model: "" });
  };

  const handleCreateService = () => {
    const id = Math.max(...inferenceServices.map(s => s.id)) + 1;
    const service = {
      id,
      name: newService.name || `service-${id}`,
      status: newService.status,
      requests: newService.requests,
      latency: newService.latency,
      uptime: newService.uptime,
      endpoint: newService.endpoint || "http://infer.example.com/" + (newService.name || `service-${id}`),
    };
    setInferenceServices([...inferenceServices, service]);
    setIsCreateServiceOpen(false);
    setNewService({ name: "", status: "运行中", requests: 0, latency: "0ms", uptime: "0天", endpoint: "" });
  };

  // Loading state for toggle actions
  const [loadingItems, setLoadingItems] = useState<Set<string>>(new Set());

  const handleToggleJobStatus = (id: number, currentStatus: string) => {
    const key = `job-${id}`;
    setLoadingItems(prev => new Set(prev).add(key));

    // Simulate API call
    setTimeout(() => {
      setTrainingJobs(jobs => jobs.map(job => {
        if (job.id === id) {
          return { ...job, status: currentStatus === "运行中" ? "已停止" : "运行中" };
        }
        return job;
      }));
      setLoadingItems(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }, 1000); // 1 second delay
  };

  const handleToggleServiceStatus = (id: number, currentStatus: string) => {
    const key = `service-${id}`;
    setLoadingItems(prev => new Set(prev).add(key));

    // Simulate API call
    setTimeout(() => {
      setInferenceServices(services => services.map(service => {
        if (service.id === id) {
          return { ...service, status: currentStatus === "运行中" ? "已停止" : "运行中" };
        }
        return service;
      }));
      setLoadingItems(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }, 1000); // 1 second delay
  };

  const handleDownloadReport = () => {
    // Define headers
    const headers = ['类别', '识别物品', '数量', '平均置信度'];

    // Convert data to CSV format
    const csvContent = [
      headers.join(','),
      ...detectionResultData.map(row =>
        [row.category, row.item, row.count, row.confidence].join(',')
      )
    ].join('\n');

    // Add BOM for proper UTF-8 handling in Excel
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `report_${selectedJobForResult?.name || 'task'}_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 模拟用户信息
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayRole = user?.role === 'admin' ? '系统管理员' : '普通用户';
  const displayName = user?.account || '未登录';

  // 获取状态样式
  const getStatusClass = (status: string) => {
    if (status === "运行中") return "status-running";
    if (status === "已完成") return "status-completed";
    if (status === "已失败") return "status-failed";
    if (status === "等待中") return "status-waiting";
    if (status === "已停止") return "status-stopped";
    return "status-waiting";
  };

  // 获取进度条颜色
  const getProgressClass = (progress: number, status: string) => {
    if (status === "已完成") return "progress-blue";
    if (status === "已失败") return "progress-red";
    if (status === "等待中") return "progress-gray";
    return "progress-green";
  };

  return (
    <div className={`layout-app-container ${theme}`}>
      {/* 侧边栏 */}
      <aside
        className={`layout-sidebar ${sidebarOpen ? 'w-64' : 'w-20'}`}
      >
        <div className="layout-sidebar-header">
          {sidebarOpen && (
            <div className="flex items-center space-x-2">
              <Server className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              <h1 className="text-xl font-bold text-gray-800 dark:text-white">智能云管理</h1>
            </div>
          )}
          {!sidebarOpen && <Server className="h-6 w-6 text-blue-600 dark:text-blue-400 mx-auto" />}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 rounded-md text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300"
          >
            <Menu className={`h-5 w-5 transition-transform ${sidebarOpen ? '' : 'rotate-180'}`} />
          </button>
        </div>

        <nav className="layout-sidebar-nav">
          <ul className="space-y-1">
            {/* <li>
              <Link
                to="/"
                className="layout-sidebar-link layout-sidebar-link-inactive"
              >
                <BarChartIcon className="h-5 w-5 mr-3" />
                {sidebarOpen && <span>仪表盘</span>}
              </Link>
            </li> */}
            <li>
              <Link
                to="/compute-power"
                className="layout-sidebar-link layout-sidebar-link-inactive"
              >
                <Cpu className="h-5 w-5 mr-3" />
                {sidebarOpen && <span>算力调度</span>}
              </Link>
            </li>
            <li>
              <Link
                to="/resource-monitoring"
                className="layout-sidebar-link layout-sidebar-link-inactive"
              >
                <Database className="h-5 w-5 mr-3" />
                {sidebarOpen && <span>资源监控</span>}
              </Link>
            </li>
            <li>
              <Link
                to="/business-management"
                className="layout-sidebar-link layout-sidebar-link-active"
              >
                <Zap className="h-5 w-5 mr-3" />
                {sidebarOpen && <span>业务管理</span>}
              </Link>
            </li>
            {user?.role === 'admin' && (
              <li>
                <Link
                  to="/compute-services"
                  className="layout-sidebar-link layout-sidebar-link-inactive"
                >
                  <Activity className="h-5 w-5 mr-3" />
                  {sidebarOpen && <span>算力监控服务</span>}
                </Link>
              </li>
            )}
          </ul>
        </nav>

        <div className="layout-sidebar-footer">
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center w-full px-3 py-2 text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            {sidebarOpen && <span className="ml-3">{theme === 'light' ? '切换暗色' : '切换亮色'}</span>}
          </button>
        </div>
      </aside>

      {/* 主内容区域 */}
      <div className="layout-main-content-wrapper">
        {/* 顶部导航栏 */}
        <header className="layout-header">
          <div className="layout-header-content">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 mr-4 rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 md:hidden"
              >
                <Menu className="h-6 w-6" />
              </button>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">业务管理模块</h2>
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 ml-2">
                <div className="hidden md:block">
                  <div className="text-sm font-medium text-gray-800 dark:text-white">{displayName}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{displayRole}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 hover:text-red-500 dark:hover:text-red-400 ml-2 shadow-sm border border-transparent hover:border-gray-200 dark:hover:border-gray-600 transition-all"
                  title="退出登录"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* 内容区域 */}
        <main className="business-main">
          <div className="business-content-wrapper">
            {/* 标题和操作按钮 */}
            <div className="business-header-section">
              <div>
                <h3 className="business-title">业务模型管理</h3>
                <p className="business-subtitle">
                  管理在线训练任务和推理服务，支持模型微调与部署
                </p>
              </div>
              <div className="business-header-actions">
                <button className="business-create-btn" onClick={() => setIsCreateTaskOpen(true)}>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  <span>创建任务</span>
                </button>
              </div>
            </div>

            {/* 统计概览卡片 */}
            <div className="business-stats-grid">
              <div className="business-stat-card">
                <div className="business-stat-header">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">活跃训练任务</p>
                    <h3 className="business-stat-value">8</h3>
                  </div>
                  <div className="business-stat-icon-wrapper bg-blue-100 dark:bg-blue-900">
                    <GitBranch className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <div className="business-stat-trend">
                  <span className="text-sm font-medium text-green-600 dark:text-green-400 flex items-center">
                    <i className="fas fa-arrow-up mr-1"></i> 2
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">较昨日</span>
                </div>
              </div>

              <div className="business-stat-card">
                <div className="business-stat-header">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">推理服务</p>
                    <h3 className="business-stat-value">15</h3>
                  </div>
                  <div className="business-stat-icon-wrapper bg-green-100 dark:bg-green-900">
                    <Network className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <div className="business-stat-trend">
                  <span className="text-sm font-medium text-green-600 dark:text-green-400 flex items-center">
                    <i className="fas fa-arrow-up mr-1"></i> 3
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">较昨日</span>
                </div>
              </div>

              <div className="business-stat-card">
                <div className="business-stat-header">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">已完成任务</p>
                    <h3 className="business-stat-value">127</h3>
                  </div>
                  <div className="business-stat-icon-wrapper bg-purple-100 dark:bg-purple-900">
                    <CheckCircle className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                </div>
                <div className="business-stat-trend">
                  <span className="text-sm font-medium text-green-600 dark:text-green-400 flex items-center">
                    <i className="fas fa-arrow-up mr-1"></i> 15%
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">较上周</span>
                </div>
              </div>

              <div className="business-stat-card">
                <div className="business-stat-header">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">模型总数</p>
                    <h3 className="business-stat-value">42</h3>
                  </div>
                  <div className="business-stat-icon-wrapper bg-amber-100 dark:bg-amber-900">
                    <Layers className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>
                <div className="business-stat-trend">
                  <span className="text-sm font-medium text-green-600 dark:text-green-400 flex items-center">
                    <i className="fas fa-arrow-up mr-1"></i> 8
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">本月新增</span>
                </div>
              </div>
            </div>

            {/* 框架使用统计图表 */}
            <div className="business-charts-grid">
              <div className="business-chart-card">
                <div className="business-chart-header">
                  <h3 className="business-chart-title">大模型使用统计</h3>
                  <div className="business-chart-actions-group">
                    <button
                      onClick={() => setLargeModelTimeRange('week')}
                      className={largeModelTimeRange === 'week' ? "business-chart-action-btn-active" : "business-chart-action-btn"}
                    >
                      本周
                    </button>
                    <button
                      onClick={() => setLargeModelTimeRange('month')}
                      className={largeModelTimeRange === 'month' ? "business-chart-action-btn-active" : "business-chart-action-btn"}
                    >
                      本月
                    </button>
                    <button
                      onClick={() => setLargeModelTimeRange('year')}
                      className={largeModelTimeRange === 'year' ? "business-chart-action-btn-active" : "business-chart-action-btn"}
                    >
                      全年
                    </button>
                  </div>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={largeModelUsageData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        fill="#8884d8"
                        paddingAngle={3}
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {largeModelUsageData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="business-chart-card">
                <div className="business-chart-header">
                  <h3 className="business-chart-title">模型类型分布</h3>
                  <div className="business-chart-actions-group">
                    <button
                      onClick={() => setModelTypeTimeRange('week')}
                      className={modelTypeTimeRange === 'week' ? "business-chart-action-btn-active" : "business-chart-action-btn"}
                    >
                      本周
                    </button>
                    <button
                      onClick={() => setModelTypeTimeRange('month')}
                      className={modelTypeTimeRange === 'month' ? "business-chart-action-btn-active" : "business-chart-action-btn"}
                    >
                      本月
                    </button>
                    <button
                      onClick={() => setModelTypeTimeRange('year')}
                      className={modelTypeTimeRange === 'year' ? "business-chart-action-btn-active" : "business-chart-action-btn"}
                    >
                      全年
                    </button>
                  </div>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={modelTypesData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        fill="#8884d8"
                        paddingAngle={3}
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {modelTypesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* 训练任务列表 */}
            <div className="business-table-card">
              <div className="business-table-header">
                <div className="business-table-header-content">
                  <h3 className="business-table-title">在线训练任务</h3>
                </div>
              </div>

              <div className="business-table-container">
                <table className="business-table">
                  <thead className="business-thead">
                    <tr>
                      <th scope="col" className="business-th">
                        任务名称
                      </th>
                      <th scope="col" className="business-th">
                        状态
                      </th>
                      <th scope="col" className="business-th">
                        进度
                      </th>
                      <th scope="col" className="business-th">
                        持续时间
                      </th>
                      <th scope="col" className="business-th">
                        任务类型
                      </th>
                      <th scope="col" className="business-th">
                        模型
                      </th>
                      <th scope="col" className="business-th text-right">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="business-tbody">
                    {currentTrainingJobs.map((job) => (
                      <tr key={job.id} className="business-tr">
                        <td className="business-td">
                          <div className="business-td-content-flex">
                            <FileText className="h-5 w-5 text-blue-500 mr-3" />
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{job.name}</div>
                          </div>
                        </td>
                        <td className="business-td">
                          <span className={`business-status-badge ${getStatusClass(job.status)}`}>
                            {job.status}
                          </span>
                        </td>
                        <td className="business-td">
                          <div className="flex items-center">
                            <span className="text-sm text-gray-900 dark:text-white mr-2">{job.progress}%</span>
                            <div className="business-progress-track">
                              <div className={`business-progress-fill ${getProgressClass(job.progress, job.status)}`}
                                style={{ width: `${job.progress}%` }}></div>
                            </div>
                          </div>
                        </td>
                        <td className="business-td">
                          <span className="text-sm text-gray-900 dark:text-white">{job.duration}</span>
                        </td>
                        <td className="business-td">
                          <div className="flex items-center">
                            <Code className="h-4 w-4 text-purple-500 mr-2" />
                            <span className="text-sm text-gray-900 dark:text-white">{job.type}</span>
                          </div>
                        </td>
                        <td className="business-td">
                          <div className="flex items-center">
                            <Layers className="h-4 w-4 text-amber-500 mr-2" />
                            <span className="text-sm text-gray-900 dark:text-white">{job.model}</span>
                          </div>
                        </td>
                        <td className="business-td text-right text-sm font-medium">
                          <div className="business-action-btn-group">
                            <button
                              className="business-action-icon-btn hover:text-blue-500"
                              title="上传代码"
                              onClick={() => {
                                const input = document.createElement('input');
                                input.type = 'file';
                                input.accept = '.py,.js,.ts,.cpp,.java'; // Optional: filter for code files
                                input.click();
                              }}
                            >
                              <Code className="h-5 w-5" />
                            </button>
                            <button
                              className="business-action-icon-btn hover:text-indigo-500"
                              title="上传文件"
                              onClick={() => {
                                const input = document.createElement('input');
                                input.type = 'file';
                                input.click();
                              }}
                            >
                              <Upload className="h-5 w-5" />
                            </button>
                            {job.status === "运行中" && (
                              <button
                                onClick={() => {
                                  setSelectedJobForResult(job);
                                  setAnalysisProgress(0);
                                  setIsResultModalOpen(true);
                                }}
                                className="business-action-icon-btn hover:text-amber-500"
                                title="查看结果"
                              >
                                <Eye className="h-5 w-5" />
                              </button>
                            )}
                            {loadingItems.has(`job-${job.id}`) ? (
                              <button className="business-action-icon-btn cursor-not-allowed opacity-70">
                                <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                              </button>
                            ) : job.status === "运行中" ? (
                              <button
                                onClick={() => handleToggleJobStatus(job.id, job.status)}
                                className="business-action-icon-btn hover:text-red-500 dark:hover:text-red-400"
                                title="停止任务"
                              >
                                <PauseCircle className="h-5 w-5" />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleToggleJobStatus(job.id, job.status)}
                                className="business-action-icon-btn hover:text-green-500 dark:hover:text-green-400"
                                title="启动任务"
                              >
                                <Play className="h-5 w-5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="business-pagination-footer">
                <div className="business-pagination-content">
                  <div className="business-pagination-text">
                    显示 {Math.min((trainingCurrentPage - 1) * trainingItemsPerPage + 1, trainingJobs.length)} 到 {Math.min(trainingCurrentPage * trainingItemsPerPage, trainingJobs.length)} 条，共 {trainingJobs.length} 条
                  </div>
                  <div className="business-pagination-controls">
                    <button
                      onClick={() => handleTrainingPageChange(trainingCurrentPage - 1)}
                      disabled={trainingCurrentPage === 1}
                      className={`business-pagination-btn ${trainingCurrentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      上一页
                    </button>
                    {Array.from({ length: trainingTotalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => handleTrainingPageChange(page)}
                        className={trainingCurrentPage === page ? "business-pagination-btn-active" : "business-pagination-btn"}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => handleTrainingPageChange(trainingCurrentPage + 1)}
                      disabled={trainingCurrentPage === trainingTotalPages}
                      className={`business-pagination-btn ${trainingCurrentPage === trainingTotalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      下一页
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 推理服务列表 */}
            <div className="business-table-card">
              <div className="business-table-header">
                <div className="business-table-header-content">
                  <h3 className="business-table-title">在线推理服务</h3>
                  <div className="business-table-actions">
                    <button className="business-batch-btn" onClick={() => setIsCreateServiceOpen(true)}>
                      新建服务
                    </button>
                  </div>
                </div>
              </div>

              <div className="business-table-container">
                <table className="business-table">
                  <thead className="business-thead">
                    <tr>
                      <th scope="col" className="business-th">
                        服务名称
                      </th>
                      <th scope="col" className="business-th">
                        状态
                      </th>
                      <th scope="col" className="business-th">
                        请求数/小时
                      </th>
                      <th scope="col" className="business-th">
                        延迟
                      </th>
                      <th scope="col" className="business-th">
                        运行时间
                      </th>
                      <th scope="col" className="business-th">
                        访问端点
                      </th>
                      <th scope="col" className="business-th text-right">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="business-tbody">
                    {currentInferenceServices.map((service) => (
                      <tr key={service.id} className="business-tr">
                        <td className="business-td">
                          <div className="business-td-content-flex">
                            <Network className="h-5 w-5 text-green-500 mr-3" />
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{service.name}</div>
                          </div>
                        </td>
                        <td className="business-td">
                          <span className={`business-status-badge ${getStatusClass(service.status)}`}>
                            {service.status}
                          </span>
                        </td>
                        <td className="business-td">
                          <span className="text-sm text-gray-900 dark:text-white">{service.requests}</span>
                        </td>
                        <td className="business-td">
                          <span className="text-sm text-gray-900 dark:text-white">{service.latency}</span>
                        </td>
                        <td className="business-td">
                          <span className="text-sm text-gray-900 dark:text-white">{service.uptime}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs text-blue-600 dark:text-blue-400 truncate max-w-xs">{service.endpoint}</span>
                        </td>
                        <td className="business-td text-right text-sm font-medium">
                          <div className="business-action-btn-group">
                            {loadingItems.has(`service-${service.id}`) ? (
                              <button className="business-action-icon-btn cursor-not-allowed opacity-70">
                                <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
                              </button>
                            ) : service.status === "运行中" ? (
                              <button
                                onClick={() => handleToggleServiceStatus(service.id, service.status)}
                                className="business-action-icon-btn hover:text-red-500 dark:hover:text-red-400"
                              >
                                <PauseCircle className="h-5 w-5" />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleToggleServiceStatus(service.id, service.status)}
                                className="business-action-icon-btn hover:text-green-500 dark:hover:text-green-400"
                              >
                                <Play className="h-5 w-5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="business-pagination-footer">
                <div className="business-pagination-content">
                  <div className="business-pagination-text">
                    显示 {Math.min((inferenceCurrentPage - 1) * inferenceItemsPerPage + 1, inferenceServices.length)} 到 {Math.min(inferenceCurrentPage * inferenceItemsPerPage, inferenceServices.length)} 条，共 {inferenceServices.length} 条
                  </div>
                  <div className="business-pagination-controls">
                    <button
                      onClick={() => handleInferencePageChange(inferenceCurrentPage - 1)}
                      disabled={inferenceCurrentPage === 1}
                      className={`business-pagination-btn ${inferenceCurrentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      上一页
                    </button>
                    {Array.from({ length: inferenceTotalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => handleInferencePageChange(page)}
                        className={inferenceCurrentPage === page ? "business-pagination-btn-active" : "business-pagination-btn"}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => handleInferencePageChange(inferenceCurrentPage + 1)}
                      disabled={inferenceCurrentPage === inferenceTotalPages}
                      className={`business-pagination-btn ${inferenceCurrentPage === inferenceTotalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      下一页
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 创建任务弹窗 */}
          {isCreateTaskOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">创建训练任务</h3>
                  <button onClick={() => setIsCreateTaskOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">任务名称</label>
                    <input type="text" value={newTask.name} onChange={e => setNewTask({ ...newTask, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">任务类型</label>
                    <select value={newTask.type} onChange={e => setNewTask({ ...newTask, type: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:outline-none">
                      <option>模型微调</option>
                      <option>模型训练</option>
                      <option>测试</option>
                      <option>目标检测</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">模型名称</label>
                    <input type="text" value={newTask.model} onChange={e => setNewTask({ ...newTask, model: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:outline-none" placeholder="如 ResNet-50" />
                  </div>
                </div>
                <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                  <button onClick={() => setIsCreateTaskOpen(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">取消</button>
                  <button onClick={handleCreateTask} className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg">确认创建</button>
                </div>
              </div>
            </div>
          )}

          {/* 创建服务弹窗 */}
          {isCreateServiceOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">创建推理服务</h3>
                  <button onClick={() => setIsCreateServiceOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">服务名称</label>
                    <input type="text" value={newService.name} onChange={e => setNewService({ ...newService, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">状态</label>
                    <select value={newService.status} onChange={e => setNewService({ ...newService, status: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:outline-none">
                      <option>运行中</option>
                      <option>已停止</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">端点 URL</label>
                    <input type="text" value={newService.endpoint} onChange={e => setNewService({ ...newService, endpoint: e.target.value })} className="w-full px-3 py-2 border rounded-lg focus:outline-none" placeholder="http://..." />
                  </div>
                </div>
                <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                  <button onClick={() => setIsCreateServiceOpen(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">取消</button>
                  <button onClick={handleCreateService} className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg">确认创建</button>
                </div>
              </div>
            </div>
          )}

          {/* 查看结果弹窗 */}
          {isResultModalOpen && selectedJobForResult && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden">
                <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-2">
                    <BarChartIcon className="h-5 w-5 text-blue-500" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">训练结果分析 - {selectedJobForResult.name}</h3>
                  </div>
                  <button onClick={() => setIsResultModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="p-6">
                  {analysisProgress < 100 ? (
                    <div className="flex flex-col items-center justify-center py-12">
                      <div className="w-16 h-16 mb-4 relative">
                        <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
                        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-blue-700 dark:text-blue-300">
                          {analysisProgress}%
                        </div>
                      </div>
                      <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">正在分析训练结果...</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">请稍候，系统正在生成详细报告</p>
                      <div className="w-64 h-2 bg-gray-200 dark:bg-gray-700 rounded-full mt-6 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 transition-all duration-300 ease-out"
                          style={{ width: `${analysisProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  ) : (
                    <div className="mb-6 animate-fadeIn">
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        以下是上传文件的识别结果分析，统计了识别出的各类物品数量及置信度。
                      </p>
                      <div className="overflow-hidden border border-gray-200 dark:border-gray-700 rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                          <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">类别</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">识别物品</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">数量</th>
                              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">平均置信度</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {detectionResultData.map((row, idx) => (
                              <tr key={idx}>
                                <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                                  <span className={`px-2 py-1 rounded-full text-xs ${row.category === '水果' ? 'bg-green-100 text-green-800' :
                                    row.category === '动物' ? 'bg-amber-100 text-amber-800' :
                                      'bg-blue-100 text-blue-800'
                                    }`}>
                                    {row.category}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{row.item}</td>
                                <td className="px-4 py-3 text-sm font-bold text-gray-900 dark:text-white">{row.count}</td>
                                <td className="px-4 py-3 text-sm">
                                  <div className="flex items-center">
                                    <div className="w-16 h-2 bg-gray-200 rounded-full mr-2">
                                      <div
                                        className="h-full bg-blue-600 rounded-full"
                                        style={{ width: row.confidence }}
                                      ></div>
                                    </div>
                                    <span className="text-gray-600 dark:text-gray-300">{row.confidence}</span>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                  <button onClick={() => setIsResultModalOpen(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">关闭</button>
                  <button
                    onClick={handleDownloadReport}
                    disabled={analysisProgress < 100}
                    className={`px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center transition-colors ${analysisProgress < 100 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'
                      }`}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    下载完整报告
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div >
    </div >

  );
}