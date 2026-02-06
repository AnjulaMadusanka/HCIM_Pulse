// import { createFromIconfontCN } from '@ant-design/icons';

// const IconFont = createFromIconfontCN({
//   scriptUrl: '//at.alicdn.com/t/font_8d5l8fzk5b87iudi.js',
// });
// export { IconFont };
import Icon from '@ant-design/icons';
import { ReactComponent as InternalChat } from './internal-chat.svg';

const InternalChatIcon = (props) => (
  <Icon style={{ fontSize: '2rem' }} component={InternalChat} {...props} />
);

export { InternalChatIcon };
