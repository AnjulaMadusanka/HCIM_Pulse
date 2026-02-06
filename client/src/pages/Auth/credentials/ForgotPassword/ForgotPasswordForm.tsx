import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Typography, Statistic } from 'antd';
import { useIntl, connect, FormattedMessage } from 'umi';
import { UserOutlined } from '@ant-design/icons';
import ProForm, { ProFormText } from '@ant-design/pro-form';
import { Link } from 'umi';

import type { Dispatch } from 'umi';
import type { credentialModalStateType } from '@/models/credential';
import type { LoginParamsType } from '@/services/login';
import type { ConnectState } from '@/models/connect';

import styles from '../../index.less';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';

const { Title } = Typography;
const { Countdown } = Statistic;

export type CredentialProps = {
  dispatch: Dispatch;
  userCredential: credentialModalStateType;
  submitting?: boolean;
};

const ForgotPasswordMessage: React.FC<{
  time: any;
  code: number;
  onFinish: () => void;
}> = ({ time, onFinish }) => (
  <Alert
    style={{
      marginBottom: 24,
      border: 'ridge',
      borderColor: 'red',
    }}
    message={
      <div style={{fontSize: "14px"}}>
        Password reset link is already sent.
        <Countdown
          value={Date.now() + 1000 * time}
          onFinish={onFinish}
          format="mm:ss"
          valueStyle={{
            fontSize: '14px',
          }}
          prefix="Please retry after"
          suffix=" minitues."
        />
      </div>
    }
    type="error"
    showIcon={false}
  />
);

const ForgotPassword: React.FC<CredentialProps> = (props) => {
  const { userCredential, submitting } = props;
  const { status, code, passwordResetLinkThreshould } = userCredential;
  const [captchaToken, setCaptchaToken] = useState('');
  const [loading, setLoading] = useState(false);
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [hideAlert, setHideAlert] = useState<boolean>(true);
  const [disableSubmitBtn, setDisableSubmitBtn] = useState<boolean>(false);


  const intl = useIntl();

  const handleReCaptchaVerify = useCallback(async () => {
    if (!executeRecaptcha) {
      return;
    }
    const token = await executeRecaptcha('login');
    setCaptchaToken(token);
  }, [executeRecaptcha]);

  useEffect(() => {
    handleReCaptchaVerify();
  }, [handleReCaptchaVerify]);

  const handleSubmit = async (values: LoginParamsType) => {
    setLoading(true);
    const { dispatch } = props;
    await handleReCaptchaVerify();

    dispatch({
      type: 'credential/forgotPassword',
      payload: { ...values, captchaToken },
      onComplete: (isSuccess: boolean) => {
        if(isSuccess) {
          setHideAlert(true);
        } else {
          setHideAlert(false);
          setDisableSubmitBtn(true)
        }
      }
    });
    setLoading(false);
  };
  return (
    <div className={styles.main}>
       <ProForm
          initialValues={{
            autoLogin: true,
          }}
          submitter={{
            render: (_, dom) => dom.pop(),
            searchConfig: {
              submitText: 'Send Reset Link',
            },
            submitButtonProps: {
              loading: submitting || loading,
              disabled: submitting || loading || disableSubmitBtn,
              size: 'large',
              style: {
                width: '100%',
              },
            },
          }}
          onFinish={(values) => {
            handleSubmit(values as LoginParamsType);
            return Promise.resolve();
          }}>
          {status === 'error' && code === 423 && hideAlert === false && !submitting &&(
            <ForgotPasswordMessage
              time={passwordResetLinkThreshould ? passwordResetLinkThreshould : 0}
              code={code}
              onFinish={() => {
                setHideAlert(true);
                setDisableSubmitBtn(false)
              }}
            />
          )}
          <>
            <Title level={5}>Forgot your password?</Title>
            <Title level={5}>
              To reset your password, enter the email address you use to login. A link
              will be emailed to this address which will allow you to reset your password.
            </Title>
            <ProFormText
              name="email"
              fieldProps={{
                size: 'large',
                prefix: <UserOutlined className={styles.prefixIcon} />,
              }}
              placeholder={intl.formatMessage({
                id: 'pages.login.email.placeholder',
                defaultMessage: 'usernamer',
              })}
              rules={[
                {
                  required: true,
                  type: 'email',
                  message: (
                    <FormattedMessage
                      id="pages.login.email.required"
                      defaultMessage="please enter username!"
                    />
                  ),
                },
              ]}
            />
          </>
          <div
            style={{
              marginBottom: 24,
            }}>
            <Link
              style={{
                float: 'right',
              }}
              to="/user/login">
              <FormattedMessage id="pages.login.login" defaultMessage="Login" />
            </Link>
          </div>
        </ProForm>
    </div>
  );
};

export default connect(({ credential, loading }: ConnectState) => ({
  userCredential: credential,
  submitting: loading.effects['credential/forgotPassword'],
}))(ForgotPassword);
