/**
 * Ant Design Pro v4 use `@ant-design/pro-layout` to handle Layout.
 *
 * @see You can view component api by: https://github.com/ant-design/ant-design-pro-layout
 */
import type {
  MenuDataItem,
  BasicLayoutProps as ProLayoutProps,
  Settings,
} from '@ant-design/pro-layout';
import ProLayout, { DefaultFooter } from '@ant-design/pro-layout';
import React, { useEffect, useMemo, useRef } from 'react';
import type { Dispatch } from 'umi';
import { Link, useIntl, connect, history } from 'umi';
import { Result, Button, Row, Col } from 'antd';
import Authorized from '@/utils/Authorized';
import RightContent from '@/components/GlobalHeader/RightContent';
import type { ConnectState } from '@/models/connect';
import { getMatchMenu } from '@umijs/route-utils';
import { useIdleTimer } from 'react-idle-timer';
import { logout } from '@/session/auth';

const appIdleTime = parseInt(REACT_APP_IDLE_TIME || 20);

const broadcast = new BroadcastChannel('reset-idle-timer-channel');

const noMatch = (
  <Result
    status={403}
    title="403"
    subTitle="Sorry, you are not authorized to access this page."
    extra={
      <Button type="primary">
        <Link to="/user/login">Go Login</Link>
      </Button>
    }
  />
);
export type BasicLayoutProps = {
  breadcrumbNameMap: Record<string, MenuDataItem>;
  route: ProLayoutProps['route'] & {
    authority: string[];
  };
  settings: Settings;
  dispatch: Dispatch;
  theme: any;
} & ProLayoutProps;
export type BasicLayoutContext = { [K in 'location']: BasicLayoutProps[K] } & {
  breadcrumbNameMap: Record<string, MenuDataItem>;
};
/** Use Authorized check all menu item */

const menuDataRender = (menuList: MenuDataItem[]): MenuDataItem[] =>
  menuList.map((item) => {
    const localItem = {
      ...item,
      children: item.children ? menuDataRender(item.children) : undefined,
    };
    return Authorized.check(item.authority, localItem, null) as MenuDataItem;
  });

const defaultFooterDom = (
  <Row>
    <Col span={24}>
      <DefaultFooter
        copyright={`${new Date().getFullYear()} Emageia (Pvt) Ltd`}
        style={{
          marginBottom: -20,
        }}
      />
    </Col>
    <Col span={24}>
      <div style={{ textAlign: 'center', fontSize: '14px', opacity: 0.6 }}>
        Version {REACT_APP_VERSION_NUMBER}
      </div>
    </Col>
  </Row>
);

const BasicLayout: React.FC<BasicLayoutProps> = (props) => {
  const {
    dispatch,
    children,
    settings,
    location = {
      pathname: '/',
    },
    collapsed,
    theme,
  } = props;

  const { sideNavMiniLogoEnable } = settings;

  const menuDataRef = useRef<MenuDataItem[]>([]);

  useEffect(() => {
    if (dispatch) {
      dispatch({
        type: 'user/fetchCurrent',
      });
      dispatch({
        type: 'settings/fetch',
      });
      dispatch({
        type: 'theme/fetchLogo',
        payload: {},
      });
    }
  }, [dispatch]);
  /** Init variables */

  const handleMenuCollapse = (payload: boolean): void => {
    if (dispatch) {
      dispatch({
        type: 'global/changeLayoutCollapsed',
        payload,
      });
    }
  };
  // get children authority
  const authorized = useMemo(
    () =>
      getMatchMenu(location.pathname || '/', menuDataRef.current).pop() || {
        authority: undefined,
      },
    [location.pathname]
  );

  const { formatMessage } = useIntl();

  const handleOnIdle = () => {
    logout();
    window.location.href = '/';
  };

  const { reset } = useIdleTimer({
    timeout: 1000 * 60 * appIdleTime, // 20 min
    onIdle: handleOnIdle,
    debounce: 500,
    crossTab: {
      emitOnAllTabs: true,
    },
  });

  // Listen to the response
  broadcast.onmessage = (event) => {
    if (event.data.type === 'RESET_IDLE_TIMER' && reset) {
      reset();
    }
  };

  return (
    <ProLayout
      formatMessage={formatMessage}
      {...props}
      {...settings}
      logo={sideNavMiniLogoEnable ? theme.miniLogo : theme.sideBarLogo}
      menuHeaderRender={(logo, title) =>
        !sideNavMiniLogoEnable ? (
          <div id="customize_menu_header" style={{ width: '100%', height: '100%' }}>
            {!collapsed && (
              // <Space
              //   direction="horizontal"
              //   style={{ width: '100%', height: '100%', justifyContent: 'center' }}>
              <img
                src={theme.sideBarLogo}
                // src={sideBarLogoURL}
                alt="logo"
                style={{ width: '100%', height: '100%', justifyContent: 'center' }}
              />
              // </Space>
            )}
          </div>
        ) : (
          <div id="customize_menu_header">
            {logo}
            {title}
          </div>
        )
      }
      onCollapse={handleMenuCollapse}
      onMenuHeaderClick={() => history.push('/')}
      menuItemRender={(menuItemProps, defaultDom) => {
        if (
          menuItemProps.isUrl ||
          !menuItemProps.path ||
          location.pathname === menuItemProps.path
        ) {
          return defaultDom;
        }
        return <Link to={menuItemProps.path}>{defaultDom}</Link>;
      }}
      breadcrumbRender={(routers = []) => [
        {
          path: '/',
          breadcrumbName: formatMessage({ id: 'menu.home' }),
        },
        ...routers,
      ]}
      itemRender={(route, params, routes, paths) => {
        const first = routes.indexOf(route) === 0;
        return first ? (
          <Link to={paths.join('/')}>{route.breadcrumbName}</Link>
        ) : (
          <span>{route.breadcrumbName}</span>
        );
      }}
      footerRender={() => {
        if (settings.footerRender || settings.footerRender === undefined) {
          return defaultFooterDom;
        }
        return null;
      }}
      menuDataRender={menuDataRender}
      rightContentRender={() => <RightContent />}
      postMenuData={(menuData) => {
        menuDataRef.current = menuData || [];
        return menuData || [];
      }}>
      <Authorized authority={authorized!.authority} noMatch={noMatch}>
        {children}
      </Authorized>
    </ProLayout>
  );
};

export default connect(({ global, settings, theme }: ConnectState) => ({
  collapsed: global.collapsed,
  settings,
  theme,
}))(BasicLayout);
