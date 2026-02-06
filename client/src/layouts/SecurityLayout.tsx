import React from 'react';
import { PageLoading } from '@ant-design/pro-layout';
import type { ConnectProps } from 'umi';
import { Redirect, connect, history } from 'umi';
// import { stringify } from 'querystring';
import type { ConnectState } from '@/models/connect';
import type { CurrentUser } from '@/models/user';
import type { IUserSession} from '@/session/auth';
import { getSession, userSession, checkAuth, authenticated as isAuthenticated} from '@/session/auth';

type SecurityLayoutProps = {
  loading?: boolean;
  currentUser?: CurrentUser;
} & ConnectProps;

type SecurityLayoutState = {
  isReady: boolean;
  session: IUserSession
  authenticated: boolean
};

class SecurityLayout extends React.Component<SecurityLayoutProps, SecurityLayoutState> {
  state: SecurityLayoutState = {
    isReady: false,
    session: userSession,
    authenticated: isAuthenticated
  };

  componentDidMount() {
    const authenticated =  checkAuth();
    const session = getSession()
    this.setState({
      isReady: true,
      session,
      authenticated
    });
    const { dispatch } = this.props;
    if (dispatch) {
      dispatch({
        type: 'user/fetchCurrent',
      });
    }
  }

  componentDidUpdate() {
    const session = getSession();
    if (!session) {
      history.push('/user/login');
    }
  }

  render() {
    const { isReady, authenticated, session } = this.state;
    const { children, loading } = this.props;
    // You can replace it to your authentication rule (such as check token exists)
    // const queryString = stringify({
    //   redirect: window.location.href,
    // });

    if ((!authenticated && loading) || !isReady) {
      return <PageLoading />;
    }

    if (!authenticated && window.location.pathname !== '/user/login') {
      return <Redirect to={`/user/login`} />;
    }

    if (authenticated && session && !session.isActiveAccount) {
      return <Redirect to={`/user/change-initial-password`} />;
    }

    return children;
  }
}

export default connect(({ user, loading }: ConnectState) => ({
  currentUser: user.currentUser,
  loading: loading.models.user,
}))(SecurityLayout);
