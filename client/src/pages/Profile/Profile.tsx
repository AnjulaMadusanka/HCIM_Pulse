import React, { useState, useEffect, useRef } from 'react';
import {
  Avatar,
  Col,
  Row,
  Typography,
  Card,
  Divider,
  message,
  Skeleton,
  Space,
  Alert,
  Button,
} from 'antd';
import { AntDesignOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { getSession } from '@/session/auth';
import { connect, Access, useAccess } from 'umi';
import { pickBy, identity } from 'lodash';
import Compressor from 'compressorjs';

import ProDescriptions from '@ant-design/pro-descriptions';

import type { UserModelState } from '@/models/user';
import type { Dispatch } from 'umi';
import type { RcFile } from 'antd/lib/upload';
import ProfileImageUpload from './Component/ProfileImageUpload';
import ChangePassword from './Component/ChangePassword';

// import styles from './Profile.less';
import { startCase, toLower } from 'lodash';

const { Text } = Typography;
const { Meta } = Card;

const defaultState = {
  firstName: '',
  lastName: '',
  email: '',
};

const refineObject = (obj: Object) => pickBy(obj, identity) as any;

type IProfileProps = {
  user: any;
  fetchingProfile: boolean;
  dispatch: Dispatch;
  profilePictureUrl?: string;
  isUploading: boolean;
};
const Profile: React.FC<IProfileProps> = ({
  dispatch,
  fetchingProfile,
  user,
  profilePictureUrl,
}) => {
  const access = useAccess();
  const [newFile, setNewFile] = useState<File | undefined>();
  // const [imageUrl, setImageUrl] = useState<string | ArrayBuffer | null>('');
  const [isLoading, setLoading] = useState<boolean>(false);

  const { id } = getSession();

  const [updatedValues, setUpdatedValues] = useState(refineObject(defaultState));
  const [state, setState] = useState({
    ...defaultState,
    role: {
      name: '',
    },
  });

  const { profile } = user;

  useEffect(() => {
    if (dispatch) {
      dispatch({
        type: 'user/getUserProfile',
      });
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (profile) {
      setState(profile);
    }
  }, [profile]);

  const compressFile = (image: File | Blob | undefined, callback: void) => {
    new Compressor(image, {
      quality: 0.6,
      convertSize: 50000,
      maxHeight: 100,
      maxWidth: 100,
      success: (compressedResult) => {
        callback(compressedResult);
      },
    });
  };

  const beforeUpload = (file: RcFile) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) {
      message.error('You can only upload JPG/PNG file!');
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('Image must smaller than 2MB!');
    }
    if (!isLt2M) {
      message.error('Image must smaller than 2MB!');
    }
    if (file.name.length >= 255) {
      message.error(`The File  name is to long!`);
      return false;
    }
    setNewFile(file);
    return isJpgOrPng && isLt2M;
  };

  const onProfilePicModalOk = async () => {
    if (newFile) {
      setLoading(true);
      compressFile(newFile, async (output: any) => {
        const formData = new FormData();
        formData.append('file', output);
        // update profile image after this
        if (dispatch) {
          dispatch({
            type: 'user/uploadUserProfilePicture',
            payload: { id, data: formData },
            onComplete: async (response: any) => {
              if (response) {
                setLoading(false);
              }
            },
          });
        }
        await setNewFile(undefined);
      });
    }
  };
  const actionRef = useRef();

  const updateValues = (values: Object) => {
    const payloadObject = pickBy(values, identity);
    dispatch({
      type: 'user/updateUserProfile',
      payload: { id, ...payloadObject },
    });
    actionRef?.current?.reload();
  };

  const validatePhone = (rule: any, value: any, callback: any) => {
    if (value) {
      if (/^[+]*[(]{0,1}[0-9]{1,3}[)]{0,1}[-\s\./0-9]{8,14}$/g.test(value.trim())) {
        callback();
      } else {
        callback(`Mobile number is not valid `);
      }
    } else {
      callback();
    }
  };

  return (
    <Access
      accessible={access.canViewProfile}
      fallback={<Alert message="Access Denied" banner />}>
      <Row>
        <Col span={24}>
          <Card
            title="User Profile Details"
            bordered={false}
            headStyle={{
              fontSize: '16pt',
            }}>
            <Skeleton loading={fetchingProfile} avatar active>
              <Meta avatar={<></>} />
              <Row align="middle" justify="space-around" gutter={[16, 16]} wrap={true}>
                <Col>
                  <Space size="large" direction="vertical" align="center">
                    <Avatar
                      size={{ xs: 24, sm: 32, md: 40, lg: 64, xl: 80, xxl: 100 }}
                      {...(!profilePictureUrl
                        ? { icon: <AntDesignOutlined /> }
                        : { src: profilePictureUrl })}
                    />
                    <ProfileImageUpload
                      isUpLoading={isLoading}
                      onOk={onProfilePicModalOk}
                      beforeUpload={beforeUpload}
                    />
                  </Space>
                </Col>
                <Col lg={18}>
                  <ProDescriptions
                    column={2}
                    actionRef={actionRef}
                    formProps={{
                      onValuesChange: (ChangedValue) => {
                        setState({ ...state, ...ChangedValue });
                        setUpdatedValues(
                          refineObject({ ...updatedValues, ...ChangedValue })
                        );
                      },
                    }}
                    title={`${state?.firstName}  ${state?.lastName}`}
                    request={async () => {
                      return Promise.resolve({
                        success: true,
                        data: {
                          email: state?.email || '',
                        },
                      });
                    }}
                    editable={{
                      type: 'multiple',
                      onSave: (key: any, record: any) => {
                        updateValues(record);
                      },
                      actionRender: (row, config) => {
                        return (
                          <div
                            style={{
                              position: 'absolute',
                              top: -4,
                            }}>
                            <Button
                              style={{
                                padding: 5,
                              }}
                              type="link"
                              onClick={() => {
                                config.form
                                  .validateFields()
                                  .then((v) => {
                                    updateValues(v);
                                    config.cancelEditable(config.recordKey);
                                  })
                                  .catch(console.log);
                              }}>
                              <CheckOutlined />
                            </Button>
                            <Button
                              style={{
                                padding: 5,
                              }}
                              type="link"
                              onClick={() => {
                                config.form.resetFields([config.recordKey]);
                                config.cancelEditable(config.recordKey);
                              }}>
                              <CloseOutlined />
                            </Button>
                          </div>
                        );
                      },
                    }}
                    // size="middle"
                    columns={[
                      {
                        title: 'Role',
                        key: 'role',
                        dataIndex: 'role',
                        editable: false,
                        valueType: 'string',
                        render: (dom, entity, index, action) => {
                          return (
                            <Text code>
                              {state && startCase(toLower(state?.role?.name))}
                            </Text>
                          );
                        },
                      },
                      {
                        title: 'E-mail',
                        key: 'email',
                        dataIndex: 'email',
                        editable: false,
                        valueType: 'string',
                      },
                      // {
                      //   title: '',
                      //   valueType: 'option',
                      //   render: () => [],
                      // },
                    ]}
                  />
                </Col>
              </Row>
            </Skeleton>
          </Card>
        </Col>
      </Row>
      <Row>
        <Divider />
        <Col span={24}>
          <Card
            title="Change Password"
            bordered={false}
            headStyle={{
              fontSize: "16pt"
            }}
            loading={fetchingProfile}>
            <Col span={12}>
              <ChangePassword userId={id} />
            </Col>
          </Card>
        </Col>
      </Row>
    </Access>
  );
};

export default connect(({ user, loading }: { user: UserModelState; loading: any }) => ({
  user,
  profilePictureUrl: user.profilePictureUrl,
  fetchingProfile: loading.effects['user/getUserProfile'],
  isUploading: loading.effects['user/updateUserProfile'],
}))(Profile);
