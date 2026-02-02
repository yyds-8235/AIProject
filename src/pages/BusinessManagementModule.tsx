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

interface TrainingJob {
  id: number;
  name: string;
  status: string;
  progress: number;
  duration: string;
  type: string;
  modelName: string;
  userId?: number;
  userName?: string;
}

interface InferenceService {
  id: number;
  name: string;
  status: string;
  requests: number;
  latency: string;
  uptime: string;
  endpoint: string;
  userId?: number;
}

const largeModelUsageData = [
  { name: 'DeepSeek-V3.1', value: 30 },
  { name: 'Doubao-Seed', value: 25 },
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
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // 可变数据状态
  const [trainingJobs, setTrainingJobs] = useState<TrainingJob[]>([]);
  const [inferenceServices, setInferenceServices] = useState<InferenceService[]>([]);
  const [trainingTotal, setTrainingTotal] = useState(0);
  const [inferenceTotal, setInferenceTotal] = useState(0);

  // Stats
  const [taskStats, setTaskStats] = useState({
    total: 0,
    running: 0,
    completed: 0,
    stopped: 0
  });



  // Pagination for training jobs
  const [trainingCurrentPage, setTrainingCurrentPage] = useState(1);
  const trainingItemsPerPage = 5;


  // Fetch training jobs
  const fetchTrainingJobs = async () => {
    try {
      const userIdParam = user?.role === 'admin' ? '' : `&userId=${user?.id}`;
      const res = await fetch(`/api/training-task/list?pageNum=${trainingCurrentPage}&pageSize=${trainingItemsPerPage}${userIdParam}`);
      const result = await res.json();
      if (result.code === 200) {
        setTrainingJobs(result.data.records);
        setTrainingTotal(result.data.total);
      }
    } catch (error) {
      console.error("Failed to fetch training jobs", error);
    }
  };

  const fetchTaskStats = async () => {
    try {
      const url = `/api/training-task/stats?userRole=${user?.role || 'user'}${user?.role !== 'admin' && user?.id ? `&userId=${user.id}` : ''}`;
      const res = await fetch(url);
      const result = await res.json();
      if (result.code === 200) {
        setTaskStats(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch task stats", error);
    }
  };

  useEffect(() => {
    fetchTrainingJobs();
    fetchTaskStats();
  }, [trainingCurrentPage, user]);

  // Time range state for charts
  const [largeModelTimeRange, setLargeModelTimeRange] = useState('month');
  const [modelTypeTimeRange, setModelTypeTimeRange] = useState('month');

  const trainingTotalPages = Math.ceil(trainingTotal / trainingItemsPerPage);
  const currentTrainingJobs = trainingJobs;

  const handleTrainingPageChange = (page: number) => {
    if (page >= 1 && page <= trainingTotalPages) {
      setTrainingCurrentPage(page);
    }
  };

  // 创建任务/服务弹窗状态
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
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

  const handleCreateTask = async () => {
    try {
      const res = await fetch('/api/training-task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newTask.name,
          type: newTask.type,
          modelName: newTask.model,
          userId: user?.id
        })
      });
      const result = await res.json();
      if (result.code === 200) {
        setIsCreateTaskOpen(false);
        setNewTask({ name: "", type: "模型微调", model: "" });
        fetchTrainingJobs();
        fetchTaskStats();
      }
    } catch (error) {
      console.error("Create task failed", error);
    }
  };

  // Loading state for toggle actions
  const [loadingItems, setLoadingItems] = useState<Set<string>>(new Set());

  const handleToggleJobStatus = async (id: number, currentStatus: string) => {
    const key = `job-${id}`;
    setLoadingItems(prev => new Set(prev).add(key));
    try {
      const res = await fetch(`/api/training-task/toggle/${id}`, { method: 'POST' });
      const result = await res.json();
      if (result.code === 200) {
        fetchTrainingJobs();
        fetchTaskStats();
      }
    } catch (error) {
      console.error("Toggle job status failed", error);
    } finally {
      setLoadingItems(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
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
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">进行中任务</p>
                    <h3 className="business-stat-value">{taskStats.running}</h3>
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
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">停止中任务</p>
                    <h3 className="business-stat-value">{taskStats.stopped}</h3>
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
                    <h3 className="business-stat-value">{taskStats.completed}</h3>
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
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">任务总数</p>
                    <h3 className="business-stat-value">{taskStats.total}</h3>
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
                      <th scope="col" className="business-th">
                        用户名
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
                            <span className="text-sm text-gray-900 dark:text-white">{job.modelName}</span>
                          </div>
                        </td>
                        <td className="business-td">
                          <div className="flex items-center">
                            <User className="h-4 w-4 text-blue-500 mr-2" />
                            <span className="text-sm text-gray-900 dark:text-white">{job.userName || '-'}</span>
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
                    显示 {trainingTotal > 0 ? (trainingCurrentPage - 1) * trainingItemsPerPage + 1 : 0} 到 {Math.min(trainingCurrentPage * trainingItemsPerPage, trainingTotal)} 条，共 {trainingTotal} 条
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