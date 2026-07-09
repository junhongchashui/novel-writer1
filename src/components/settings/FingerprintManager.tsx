import React from 'react';
import {
  Button,
  List,
  Tag,
  Space,
  Modal,
  Input,
  message,
  Typography,
  Empty,
  Spin,
  Card,
  Descriptions,
} from 'antd';
import {
  UploadOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  StopOutlined,
  EditOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useFingerprintStore } from '../../stores/fingerprintStore';
import type { FingerprintRecord } from '../../types/fingerprint';

const { Text, Paragraph } = Typography;

export const FingerprintManager: React.FC = () => {
  const { t } = useTranslation();
  const {
    list,
    activeFingerprint,
    isGenerating,
    progress,
    loadList,
    loadActive,
    generateFromContent,
    activate,
    deactivate,
    remove,
    rename,
    clearProgress,
  } = useFingerprintStore();

  const [nameModalOpen, setNameModalOpen] = React.useState(false);
  const [pendingFile, setPendingFile] = React.useState<{
    path: string;
    content: string;
    hash: string;
  } | null>(null);
  const [nameInput, setNameInput] = React.useState('');
  const [detailRecord, setDetailRecord] = React.useState<FingerprintRecord | null>(null);
  const [renameTarget, setRenameTarget] = React.useState<FingerprintRecord | null>(null);
  const [renameValue, setRenameValue] = React.useState('');

  React.useEffect(() => {
    loadList();
    loadActive();
  }, [loadList, loadActive]);

  const handleSelectFile = async (): Promise<void> => {
    try {
      const filePath = await window.electronAPI.dialog.openFile({
        filters: [{ name: t('fingerprint.textFile'), extensions: ['txt', 'md'] }],
      });
      if (!filePath) return;

      const { content, hash } = await window.electronAPI.fingerprint.readFile(filePath);
      const existing = await window.electronAPI.fingerprint.checkHash(hash);
      if (existing) {
        message.warning(t('fingerprint.alreadyGenerated', { name: existing.name }));
        return;
      }

      setPendingFile({ path: filePath, content, hash });
      const defaultName =
        filePath.split(/[\\/]/).pop()?.replace(/\.[^.]+$/, '') || t('fingerprint.defaultName');
      setNameInput(defaultName);
      setNameModalOpen(true);
    } catch (err) {
      message.error(`${t('fingerprint.readFileFailed')}: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleConfirmGenerate = async (): Promise<void> => {
    if (!pendingFile || !nameInput.trim()) {
      message.warning(t('fingerprint.enterName'));
      return;
    }
    setNameModalOpen(false);
    await generateFromContent({
      name: nameInput.trim(),
      filePath: pendingFile.path,
      content: pendingFile.content,
      hash: pendingFile.hash,
    });
    setPendingFile(null);
    clearProgress();
  };

  const handleRename = (record: FingerprintRecord): void => {
    setRenameTarget(record);
    setRenameValue(record.name);
  };

  const handleRenameConfirm = async (): Promise<void> => {
    if (!renameTarget || !renameValue.trim()) return;
    await rename(renameTarget.id, renameValue.trim());
    setRenameTarget(null);
  };

  const handleDelete = (record: FingerprintRecord): void => {
    Modal.confirm({
      title: t('launcher.confirmDeleteTitle'),
      content: t('fingerprint.confirmDeleteWithName', { name: record.name }),
      okText: t('common.delete'),
      okType: 'danger',
      cancelText: t('common.cancel'),
      onOk: () => remove(record.id),
    });
  };

  const progressMessage =
    progress && 'message' in progress ? progress.message : undefined;

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Button
          type="primary"
          icon={<UploadOutlined />}
          onClick={handleSelectFile}
          loading={isGenerating}
          disabled={isGenerating}
        >
          {t('fingerprint.uploadToGenerate')}
        </Button>
        {activeFingerprint && (
          <Tag color="green" icon={<CheckCircleOutlined />}>
            {t('fingerprint.currentlyActive', { name: activeFingerprint.name })}
          </Tag>
        )}
      </Space>

      {isGenerating && progressMessage && (
        <Card size="small" style={{ marginBottom: 16 }}>
          <Space>
            <Spin size="small" />
            <Text>{progressMessage}</Text>
          </Space>
        </Card>
      )}

      {list.length === 0 && !isGenerating ? (
        <Empty description={t('fingerprint.noFingerprints')} />
      ) : (
        <List
          dataSource={list}
          renderItem={(record) => (
            <List.Item
              actions={[
                record.isActive ? (
                  <Button
                    key="deactivate"
                    size="small"
                    icon={<StopOutlined />}
                    onClick={() => deactivate()}
                  >
                    {t('fingerprint.deactivate')}
                  </Button>
                ) : (
                  <Button
                    key="activate"
                    size="small"
                    type="primary"
                    icon={<CheckCircleOutlined />}
                    onClick={() => activate(record.id)}
                  >
                    {t('fingerprint.activate')}
                  </Button>
                ),
                <Button
                  key="detail"
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={() => setDetailRecord(record)}
                >
                  {t('fingerprint.detail')}
                </Button>,
                <Button
                  key="rename"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => handleRename(record)}
                >
                  {t('common.rename')}
                </Button>,
                <Button
                  key="delete"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete(record)}
                >
                  {t('common.delete')}
                </Button>,
              ]}
            >
              <List.Item.Meta
                title={
                  <Space>
                    <Text strong>{record.name}</Text>
                    {record.isActive && <Tag color="green">{t('fingerprint.active')}</Tag>}
                  </Space>
                }
                description={
                  <Space split={<Text type="secondary">·</Text>}>
                    <Text type="secondary">{t('fingerprint.wordCount', { count: record.wordCount })}</Text>
                    <Text type="secondary">{record.createdAt}</Text>
                    {record.summary && (
                      <Text
                        type="secondary"
                        ellipsis
                        style={{ maxWidth: 300 }}
                      >
                        {record.summary}
                      </Text>
                    )}
                  </Space>
                }
              />
            </List.Item>
          )}
        />
      )}

      <Modal
        title={t('fingerprint.nameFingerprint')}
        open={nameModalOpen}
        onOk={handleConfirmGenerate}
        onCancel={() => {
          setNameModalOpen(false);
          setPendingFile(null);
        }}
        okText={t('fingerprint.startAnalysis')}
        cancelText={t('common.cancel')}
      >
        <Input
          placeholder={t('fingerprint.namePlaceholder')}
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          onPressEnter={handleConfirmGenerate}
        />
      </Modal>

      <Modal
        title={t('fingerprint.renameTitle')}
        open={!!renameTarget}
        onOk={handleRenameConfirm}
        onCancel={() => setRenameTarget(null)}
        okText={t('common.save')}
        cancelText={t('common.cancel')}
      >
        <Input
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          onPressEnter={handleRenameConfirm}
        />
      </Modal>

      <Modal
        title={detailRecord ? t('fingerprint.detailTitle', { name: detailRecord.name }) : ''}
        open={!!detailRecord}
        onCancel={() => setDetailRecord(null)}
        footer={null}
        width={720}
      >
        {detailRecord && <FingerprintDetail record={detailRecord} />}
      </Modal>
    </div>
  );
};

const FingerprintDetail: React.FC<{ record: FingerprintRecord }> = ({ record }) => {
  const { t } = useTranslation();
  const fp = record.fingerprint;
  return (
    <div>
      <Paragraph strong>{fp.overallSummary}</Paragraph>
      <Descriptions column={1} size="small" bordered>
        <Descriptions.Item label={t('fingerprint.languageFeatures')}>
          {t('fingerprint.sentencePattern')}：{fp.language.sentencePattern}
          <br />
          {t('fingerprint.sentenceLength')}：{fp.language.averageSentenceLength}
          <br />
          {t('fingerprint.vocabulary')}：{fp.language.vocabularyLevel}
          <br />
          {t('fingerprint.rhetoric')}：{fp.language.rhetoricDevices.join('、')}
          <br />
          {t('fingerprint.distinctiveWords')}：{fp.language.distinctiveWords.join('、')}
          <br />
          {t('fingerprint.punctuation')}：{fp.language.punctuationHabits}
        </Descriptions.Item>
        <Descriptions.Item label={t('fingerprint.narrativeFeatures')}>
          {t('fingerprint.perspective')}：{fp.narrative.perspective}
          <br />
          {t('fingerprint.pacing')}：{fp.narrative.pacing}
          <br />
          {t('fingerprint.sceneTransition')}：{fp.narrative.sceneTransition}
          <br />
          {t('fingerprint.dialogueStyle')}：{fp.narrative.dialogueStyle}
          <br />
          {t('fingerprint.descriptionStyle')}：{fp.narrative.descriptionStyle}
        </Descriptions.Item>
        <Descriptions.Item label={t('fingerprint.structureFeatures')}>
          {t('fingerprint.chapterPattern')}：{fp.structure.chapterPattern}
          <br />
          {t('fingerprint.plotDensity')}：{fp.structure.plotDensity}
          <br />
          {t('fingerprint.cliffhangerUsage')}：{fp.structure.cliffhangerUsage}
          <br />
          {t('fingerprint.foreshadowingStyle')}：{fp.structure.foreshadowingStyle}
        </Descriptions.Item>
        <Descriptions.Item label={t('fingerprint.toneFeatures')}>
          {t('fingerprint.overallTone')}：{fp.tone.overallTone}
          <br />
          {t('fingerprint.humorStyle')}：{fp.tone.humorStyle}
          <br />
          {t('fingerprint.emotionalExpression')}：{fp.tone.emotionalExpression}
          <br />
          {t('fingerprint.atmosphereBuilding')}：{fp.tone.atmosphereBuilding}
        </Descriptions.Item>
        <Descriptions.Item label={t('fingerprint.signatureFeatures')}>
          {t('fingerprint.catchphrases')}：{fp.signatures.catchphrases.join('、')}
          <br />
          {t('fingerprint.characterSpeech')}：{fp.signatures.characterSpeechPatterns}
          <br />
          {t('fingerprint.openingStyle')}：{fp.signatures.openingStyle}
          <br />
          {t('fingerprint.endingStyle')}：{fp.signatures.endingStyle}
          <br />
          {t('fingerprint.metaphors')}：{fp.signatures.metaphors.join('、')}
        </Descriptions.Item>
        <Descriptions.Item label={t('fingerprint.writingTips')}>
          <ol>
            {fp.writingTips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ol>
        </Descriptions.Item>
      </Descriptions>
    </div>
  );
};
