import React from 'react';
import { formatWordCount } from '../../utils/format';

interface WordCountProps {
  count: number;
}

export const WordCount: React.FC<WordCountProps> = ({ count }) => {
  return <span>{formatWordCount(count)}</span>;
};
