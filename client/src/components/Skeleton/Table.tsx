import type { SkeletonProps } from 'antd';
import { Skeleton, Table } from 'antd';

type SkeletonTableProps = SkeletonProps & {
  rowCount?: number;
  columnCount?: number;
};

export default function SkeletonTable({
  loading = false,
  active = false,
  rowCount = 5,
  columnCount = 5,
  children,
  className,
}: SkeletonTableProps): JSX.Element {
  const column = {
    key: '2',
    name: 'John',
    age: 42,
    address: '10 Downing Street',
  };
  return loading ? (
    <Table
      rowKey="key"
      pagination={false}
      dataSource={[...Array(rowCount)].map((_, index) => ({
        key: `key${index}`,
      }))}
      columns={[...Array(columnCount)].map(() => {
        return {
          ...column,
          render: function renderPlaceholder() {
            return (
              <Skeleton title active={active} paragraph={false} className={className} />
            );
          },
        };
      })}
    />
  ) : (
    <>{children}</>
  );
}
