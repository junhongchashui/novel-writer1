import React from 'react';
import { Input } from 'antd';
import { useTranslation } from 'react-i18next';

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  placeholder,
}) => {
  const { t } = useTranslation();
  const inputRef = React.useRef<any>(null);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <Input.Search
      ref={inputRef}
      placeholder={placeholder ?? `${t('common.search')}...`}
      allowClear
      onSearch={onSearch}
      style={{ width: 240 }}
    />
  );
};
