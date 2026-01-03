import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, User } from '@/contexts/authContext';
import { User as UserIcon, Lock, Shield, ArrowRight, UserCircle } from 'lucide-react';
import { toast } from 'sonner';
import '@/style/Login.css';

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [role, setRole] = useState<'admin' | 'user'>('user');
    const [formData, setFormData] = useState({
        account: '',
        password: ''
    });

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.account || !formData.password) {
            toast.error('请输入账号和密码');
            return;
        }

        // 简单模拟登录逻辑
        const user: User = {
            account: formData.account,
            role: role
        };

        login(user);
        toast.success(`${isLogin ? '登录' : '注册'}成功`, {
            description: `欢迎回来，${role === 'admin' ? '管理员' : '用户'} ${formData.account}`
        });
        navigate('/');
    };

    return (
        <div className="login-page">
            {/* 背景装饰 */}
            <div className="login-bg-decoration">
                <div className="login-bg-circle-1"></div>
                <div className="login-bg-circle-2"></div>
                <div className="login-bg-circle-3"></div>
            </div>

            <div className="login-card">
                <div className="login-card-content">
                    <div className="login-header">
                        <div className="login-header-icon-wrapper">
                            <Shield className="login-header-icon" />
                        </div>
                        <h2 className="login-header-title">
                            {isLogin ? '欢迎登录' : '创建账号'}
                        </h2>
                        <p className="login-header-subtitle">
                            智能云管理平台
                        </p>
                    </div>

                    <div className="login-role-switch-container">
                        <div
                            className={`login-role-indicator ${role === 'admin' ? 'left-1' : 'left-[calc(50%+4px)]'}`}
                        ></div>
                        <button
                            type="button"
                            onClick={() => setRole('admin')}
                            className={`login-role-btn ${role === 'admin' ? 'login-role-btn-active' : 'login-role-btn-inactive'}`}
                        >
                            <Shield className="w-4 h-4 mr-2" />
                            管理员
                        </button>
                        <button
                            type="button"
                            onClick={() => setRole('user')}
                            className={`login-role-btn ${role === 'user' ? 'login-role-btn-active' : 'login-role-btn-inactive'}`}
                        >
                            <UserIcon className="w-4 h-4 mr-2" />
                            普通用户
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="space-y-1">
                            <label className="login-input-label">账号</label>
                            <div className="login-input-group group">
                                <div className="login-input-icon-wrapper">
                                    <UserCircle className="login-input-icon" />
                                </div>
                                <input
                                    type="text"
                                    required
                                    value={formData.account}
                                    onChange={(e) => setFormData({ ...formData, account: e.target.value })}
                                    className="login-input"
                                    placeholder="请输入您的账号"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="login-input-label">密码</label>
                            <div className="login-input-group group">
                                <div className="login-input-icon-wrapper">
                                    <Lock className="login-input-icon" />
                                </div>
                                <input
                                    type="password"
                                    required
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="login-input"
                                    placeholder="请输入您的密码"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="login-submit-btn"
                        >
                            {isLogin ? '立即登录' : '立即注册'}
                            <ArrowRight className="ml-2 w-4 h-4" />
                        </button>
                    </form>

                    <div className="login-footer">
                        <p className="login-footer-text">
                            {isLogin ? '还没有账号？' : '已有账号？'}
                            <button
                                onClick={() => setIsLogin(!isLogin)}
                                className="login-footer-link"
                            >
                                {isLogin ? '去注册' : '去登录'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
