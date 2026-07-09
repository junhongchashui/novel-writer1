import React, { useEffect } from 'react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider, App as AntdApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import enUS from 'antd/locale/en_US';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Launcher } from './screens/Launcher';
import { Workspace } from './screens/Workspace';
import { Settings } from './screens/Settings';
import { Login } from './screens/Login';
import { UserManagement } from './screens/admin/UserManagement';
import { RoleManagement } from './screens/admin/RoleManagement';
import { RouteGuard } from './components/auth/RouteGuard';
import { PermGuard } from './components/auth/PermGuard';
import { useAuthStore } from './stores/authStore';
import { useSettingsStore } from './stores/settingsStore';

export const App: React.FC = () => {
  const language = useSettingsStore((s) => s.language);

  // 应用启动时初始化认证状态；设置加载延迟到用户登录后（Launcher 中触发），
  // 避免 settings handler 因未登录拒绝访问而报错。
  useEffect(() => {
    void useAuthStore.getState().init();
  }, []);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      html, body, #root {
        height: 100%;
        width: 100%;
        overflow: hidden;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <ErrorBoundary>
      <ConfigProvider locale={language === 'en' ? enUS : zhCN}>
        <AntdApp>
          <MemoryRouter initialEntries={['/']}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/"
                element={
                  <RouteGuard>
                    <Launcher />
                  </RouteGuard>
                }
              />
              <Route
                path="/workspace"
                element={
                  <RouteGuard>
                    <Workspace />
                  </RouteGuard>
                }
              />
              <Route
                path="/workspace/:projectId"
                element={
                  <RouteGuard>
                    <Workspace />
                  </RouteGuard>
                }
              />
              <Route
                path="/settings"
                element={
                  <RouteGuard>
                    <Settings />
                  </RouteGuard>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <RouteGuard>
                    <PermGuard perm="user:manage">
                      <UserManagement />
                    </PermGuard>
                  </RouteGuard>
                }
              />
              <Route
                path="/admin/roles"
                element={
                  <RouteGuard>
                    <PermGuard perm="role:manage">
                      <RoleManagement />
                    </PermGuard>
                  </RouteGuard>
                }
              />
            </Routes>
          </MemoryRouter>
        </AntdApp>
      </ConfigProvider>
    </ErrorBoundary>
  );
};
