import type { MenuDataItem } from '@ant-design/pro-layout';
import { getMenuData, getPageTitle } from '@ant-design/pro-layout';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { Card } from 'antd';
import { useIntl, connect } from 'umi';
import React, { useEffect } from 'react';
import styles from './UserLayout.less';

import type { ConnectProps } from 'umi';
import type { ConnectState } from '@/models/connect';
import type { Dispatch } from 'umi';

// const { Title } = Typography;
const logoURL = `${REACT_APP_SERVER_HOST}/theme/static-img/logo`;

export type UserLayoutProps = {
  breadcrumbNameMap: Record<string, MenuDataItem>;
  dispatch: Dispatch;
} & Partial<ConnectProps>;

const UserLayout: React.FC<UserLayoutProps> = (props) => {
  const {
    route = {
      routes: [],
    },
    dispatch,
  } = props;
  const { routes = [] } = route;
  const {
    children,
    location = {
      pathname: '',
    },
  } = props;
  const { formatMessage } = useIntl();
  const { breadcrumb } = getMenuData(routes);
  const title = getPageTitle({
    pathname: location.pathname,
    formatMessage,
    breadcrumb,
    ...props,
  });

  useEffect(() => {
    if (dispatch) {
      dispatch({
        type: 'settings/fetch',
      });
    }
  }, [dispatch]);

  return (
    <HelmetProvider>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={title} />
      </Helmet>

      <div className={styles.container}>
        {/* <div className={styles.lang}>
          <SelectLang />
        </div> */}
        <div className={styles.content}>
          <Card className={styles.content_body} title={false} bordered={false}>
            <div className={styles.top}>
              <div className={styles.header}>
                <img alt="logo" className={styles.logo} src={logoURL} />
              </div>
              {/* <Title level={4}>{REACT_APP_LOGIN_DESCRIPTION}</Title> */}
              {/* <div className={styles.desc}>
              {REACT_APP_LOGIN_CONTACT_DESCRIPTION}
              {''}
              <Typography.Link href={`mailto:${REACT_APP_LOGIN_CONTACT_EMAIL}`}>
                {REACT_APP_LOGIN_CONTACT_EMAIL}{' '}
              </Typography.Link>
            </div> */}
            </div>
            {children}
          </Card>
        </div>
        {/* <DefaultFooter /> */}
      </div>
    </HelmetProvider>
  );
};

export default connect(({ settings }: ConnectState) => ({ ...settings }))(UserLayout);
