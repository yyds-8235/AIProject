import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/contexts/authContext';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { Bell, Settings, HelpCircle, Moon, Sun, Menu, User, Server, Cpu, Database, Zap, Clock, DollarSign, BarChart2, LogOut, ChevronRight, X, Activity } from 'lucide-react';
import '@/style/Layout.css';
import '@/style/Home.css';
import '@/style/ComputePowerModule.css';

// 模拟数据
const resourceUtilizationData = [
  { name: 'CPU', value: 65 },
  { name: '内存', value: 40 },
  { name: '存储', value: 75 },
  { name: '网络', value: 30 }
];

const computeInstancesData = [
  { name: '在线训练', count: 8 },
  { name: '在线推理', count: 15 },
  { name: '开发环境', count: 12 },
  { name: '测试环境', count: 5 }
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const [instanceCount, setInstanceCount] = useState(40);
  const [isCreating, setIsCreating] = useState(false);
  const [createProgress, setCreateProgress] = useState(0);

  const [resourceChartRange, setResourceChartRange] = useState<'day' | 'week' | 'month'>('week');
  const [instanceChartRange, setInstanceChartRange] = useState<'day' | 'week' | 'month'>('week');

  const handleCreateInstance = () => {
    if (isCreating) return;

    setIsCreating(true);
    setCreateProgress(0);

    const duration = 10000; // 10s
    const intervalTime = 100;
    const steps = duration / intervalTime;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const newProgress = Math.min((currentStep / steps) * 100, 100);
      setCreateProgress(newProgress);

      if (currentStep >= steps) {
        clearInterval(timer);
        setIsCreating(false);
        setInstanceCount(prev => prev + 1);
        toast.success('实例创建成功！');
      }
    }, intervalTime);
  };

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isResourcePackageOpen, setIsResourcePackageOpen] = useState(false);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (isUploading) return;

    setIsUploading(true);
    setUploadProgress(0);

    const duration = 5000; // 5s for upload
    const intervalTime = 100;
    const steps = duration / intervalTime;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const newProgress = Math.min((currentStep / steps) * 100, 100);
      setUploadProgress(newProgress);

      if (currentStep >= steps) {
        clearInterval(timer);
        setIsUploading(false);
        toast.success(`文件 ${file.name} 上传成功！`);
        // Reset file input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }, intervalTime);
  };

  const displayRole = user?.role === 'admin' ? '系统管理员' : '普通用户';
  const displayName = user?.account || '未登录';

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
            <li>
              <Link
                to="/"
                className="layout-sidebar-link layout-sidebar-link-active"
              >
                <BarChart2 className="h-5 w-5 mr-3" />
                {sidebarOpen && <span>仪表盘</span>}
              </Link>
            </li>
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
                className="layout-sidebar-link layout-sidebar-link-inactive"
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
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">仪表盘概览</h2>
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
        <main className="home-main">
          <div className="home-content-container">
            {/* 数据卡片 */}
            <div className="home-stats-grid">
              <div className="home-stat-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">总实例数</p>
                    <h3 className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">{instanceCount}</h3>
                  </div>
                  <div className="home-stat-icon-wrapper bg-blue-100 dark:bg-blue-900">
                    <Server className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <div className="home-stat-trend">
                  <span className="text-sm font-medium text-green-600 dark:text-green-400 flex items-center">
                    <i className="fas fa-arrow-up mr-1"></i> 12%
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">较上周</span>
                </div>
              </div>

              <div className="home-stat-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">活跃实例</p>
                    <h3 className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">28</h3>
                  </div>
                  <div className="home-stat-icon-wrapper bg-green-100 dark:bg-green-900">
                    <Zap className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <div className="home-stat-trend">
                  <span className="text-sm font-medium text-green-600 dark:text-green-400 flex items-center">
                    <i className="fas fa-arrow-up mr-1"></i> 8%
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">较上周</span>
                </div>
              </div>

              <div className="home-stat-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">资源利用率</p>
                    <h3 className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">62%</h3>
                  </div>
                  <div className="home-stat-icon-wrapper bg-purple-100 dark:bg-purple-900">
                    <BarChart2 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                </div>
                <div className="home-stat-trend">
                  <span className="text-sm font-medium text-red-600 dark:text-red-400 flex items-center">
                    <i className="fas fa-arrow-up mr-1"></i> 5%
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">较上周</span>
                </div>
              </div>

              <div className="home-stat-card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">运行时长</p>
                    <h3 className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">1,240h</h3>
                  </div>
                  <div className="home-stat-icon-wrapper bg-amber-100 dark:bg-amber-900">
                    <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>
                <div className="home-stat-trend">
                  <span className="text-sm font-medium text-green-600 dark:text-green-400 flex items-center">
                    <i className="fas fa-arrow-up mr-1"></i> 20%
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">较上周</span>
                </div>
              </div>
            </div>

            {/* 图表区域 */}
            <div className="home-charts-grid">
              <div className="home-chart-card">
                <div className="home-chart-header">
                  <h3 className="home-chart-title">资源利用率分布</h3>
                  <div className="home-chart-actions">
                    <button
                      onClick={() => setResourceChartRange('day')}
                      className={resourceChartRange === 'day' ? "home-chart-action-btn-active" : "home-chart-action-btn"}
                    >
                      今日
                    </button>
                    <button
                      onClick={() => setResourceChartRange('week')}
                      className={resourceChartRange === 'week' ? "home-chart-action-btn-active" : "home-chart-action-btn"}
                    >
                      本周
                    </button>
                    <button
                      onClick={() => setResourceChartRange('month')}
                      className={resourceChartRange === 'month' ? "home-chart-action-btn-active" : "home-chart-action-btn"}
                    >
                      本月
                    </button>
                  </div>
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={resourceUtilizationData}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={120}
                        fill="#8884d8"
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {resourceUtilizationData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="home-chart-card">
                <div className="home-chart-header">
                  <h3 className="home-chart-title">实例类型分布</h3>
                  <div className="home-chart-actions">
                    <button
                      onClick={() => setInstanceChartRange('day')}
                      className={instanceChartRange === 'day' ? "home-chart-action-btn-active" : "home-chart-action-btn"}
                    >
                      今日
                    </button>
                    <button
                      onClick={() => setInstanceChartRange('week')}
                      className={instanceChartRange === 'week' ? "home-chart-action-btn-active" : "home-chart-action-btn"}
                    >
                      本周
                    </button>
                    <button
                      onClick={() => setInstanceChartRange('month')}
                      className={instanceChartRange === 'month' ? "home-chart-action-btn-active" : "home-chart-action-btn"}
                    >
                      本月
                    </button>
                  </div>
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={computeInstancesData}>
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#8884d8" radius={[4, 4, 0, 0]}>
                        {computeInstancesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* 快速操作区域 */}
            <div className="home-quick-actions-card">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">快速操作</h3>
              <div className="home-quick-actions-grid">
                <button
                  onClick={handleCreateInstance}
                  disabled={isCreating}
                  className="home-quick-action-btn"
                >
                  <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center mb-2">
                    <Server className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">创建实例</span>
                </button>
                <button
                  onClick={handleUploadClick}
                  disabled={isUploading}
                  className="home-quick-action-btn"
                >
                  <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mb-2">
                    <Database className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">上传数据</span>
                </button>
                <button
                  onClick={() => setIsResourcePackageOpen(true)}
                  className="home-quick-action-btn"
                >
                  <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center mb-2">
                    <DollarSign className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">资源包</span>
                </button>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>
        </main>
      </div>
      {(isCreating || isUploading) && (
        <div className="home-loading-overlay">
          <div className="home-loading-box">
            <div className="home-loading-bar-bg">
              <div
                className="home-loading-bar-fill"
                style={{ width: `${isCreating ? createProgress : uploadProgress}%` }}
              />
            </div>
            <p className="text-white font-medium text-lg">
              {isCreating ? '正在创建实例...' : '正在上传数据...'} {Math.round(isCreating ? createProgress : uploadProgress)}%
            </p>
            <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
          </div>
        </div>
      )}

      {/* Resource Package Modal */}
      {isResourcePackageOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">算力服务类型</h3>
              <button onClick={() => setIsResourcePackageOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="computepower-services-grid">
                <div className="computepower-service-item">
                  <div className="computepower-service-header">
                    <h4 className="computepower-service-title">按卡时计费</h4>
                    <Clock className="h-5 w-5 text-green-500" />
                  </div>
                  <p className="computepower-service-desc">
                    灵活计费，按需使用，适合短期或不确定时长的任务
                  </p>
                  <div className="computepower-service-footer">
                    <span className="computepower-price">¥3.20/卡时</span>
                    <button className="computepower-detail-link">
                      了解详情 <ChevronRight className="h-4 w-4 ml-1" />
                    </button>
                  </div>
                </div>

                <div className="computepower-service-item-recommended">
                  <div className="computepower-service-header">
                    <div className="flex items-center">
                      <h4 className="computepower-service-title">包日套餐</h4>
                      <span className="computepower-recommend-badge">推荐</span>
                    </div>
                    <Clock className="h-5 w-5 text-green-500" />
                  </div>
                  <p className="computepower-service-desc">
                    按天计费，性价比高，适合需要稳定运行一天以上的任务
                  </p>
                  <div className="computepower-service-footer">
                    <div>
                      <span className="computepower-price">¥64.25/卡天</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 line-through ml-2">¥76.80</span>
                    </div>
                    <button className="computepower-detail-link">
                      了解详情 <ChevronRight className="h-4 w-4 ml-1" />
                    </button>
                  </div>
                </div>

                <div className="computepower-service-item">
                  <div className="computepower-service-header">
                    <h4 className="computepower-service-title">包周包月</h4>
                    <Clock className="h-5 w-5 text-green-500" />
                  </div>
                  <p className="computepower-service-desc">
                    长期使用最优惠，适合持续开发和训练场景
                  </p>
                  <div className="computepower-service-footer">
                    <span className="computepower-price">低至¥51.40/卡天</span>
                    <button className="computepower-detail-link">
                      了解详情 <ChevronRight className="h-4 w-4 ml-1" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}