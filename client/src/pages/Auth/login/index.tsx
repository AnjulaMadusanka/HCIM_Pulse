import React from 'react';
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';
import LoginForm from './LoginForm';

export type LoginProps = ``;

const reCaptchaKey = REACT_APP_CAPTCHA_SITE_KEY

const Login: React.FC<LoginProps> = () => {
  return (
    <GoogleReCaptchaProvider
      useRecaptchaNet
      reCaptchaKey={reCaptchaKey}
      scriptProps={{ async: true, defer: true, appendTo: 'body' }}
    >
    <LoginForm />
  </GoogleReCaptchaProvider>
  );
};

export default Login;
