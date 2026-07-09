import React from 'react';
import {
  Layout,
  Typography,
  Select,
  Radio,
  Checkbox,
  Input,
  Button,
  Space,
  Divider,
  message,
  Form,
} from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../stores/settingsStore';
import { ProviderList } from '../components/settings/ProviderList';
import { ProviderForm } from '../components/settings/ProviderForm';
import { FingerprintManager } from '../components/settings/FingerprintManager';
import { APP_VERSION, APP_NAME } from '../consts/product';
import type { ModelProvider } from '../stores/settingsStore';
import type { StylePreference, PersonPreference } from '../stores/settingsStore';
import type { AppLanguage } from '../i18n';

const { Title, Text } = Typography;
const { Content } = Layout;
const { TextArea } = Input;

export const Settings: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    stylePreference,
    personPreference,
    writingHabits,
    extraInstructions,
    language,
    addProvider,
    setStyle,
    setPerson,
    setExtraInstructions,
    setLanguage,
    loadSettings,
  } = useSettingsStore();

  const STYLE_OPTIONS: { value: StylePreference; label: string }[] = [
    { value: '平实', label: t('settings.stylePlain') },
    { value: '细腻', label: t('settings.styleDelicate') },
    { value: '幽默', label: t('settings.styleHumor') },
    { value: '冷峻', label: t('settings.styleSolemn') },
    { value: '诗意', label: t('settings.stylePoetic') },
  ];

  const HABIT_OPTIONS = [
    t('settings.habitShortSentences'),
    t('settings.habitLongSentences'),
    t('settings.habitDialogue'),
    t('settings.habitDescription'),
  ];

  const [providerFormOpen, setProviderFormOpen] = React.useState(false);
  const [editingProvider, setEditingProvider] = React.useState<ModelProvider | undefined>(undefined);
  const [localStyle, setLocalStyle] = React.useState<StylePreference>(stylePreference);
  const [localPerson, setLocalPerson] = React.useState<PersonPreference>(personPreference);
  const [localHabits, setLocalHabits] = React.useState<string[]>(writingHabits);
  const [localInstructions, setLocalInstructions] = React.useState(extraInstructions);

  React.useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  React.useEffect(() => {
    setLocalStyle(stylePreference);
    setLocalPerson(personPreference);
    setLocalHabits(writingHabits);
    setLocalInstructions(extraInstructions);
  }, [stylePreference, personPreference, writingHabits, extraInstructions]);

  const handleSave = async (): Promise<void> => {
    try {
      await setStyle(localStyle);
      await setPerson(localPerson);

      const habitsToToggle = HABIT_OPTIONS.filter((h) => {
        const isInLocal = localHabits.includes(h);
        const isInStore = writingHabits.includes(h);
        return isInLocal !== isInStore;
      });

      for (const h of habitsToToggle) {
        await useSettingsStore.getState().toggleHabit(h);
      }

      await setExtraInstructions(localInstructions);
      message.success(t('settings.settingsSaved'));
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      message.error(`${t('settings.settingsSaveFailed')}: ${errMsg}`);
    }
  };

  const handleLanguageChange = async (lang: AppLanguage): Promise<void> => {
    await setLanguage(lang);
  };

  const handleAddProvider = async (p: ModelProvider): Promise<void> => {
    await addProvider(p);
    setProviderFormOpen(false);
  };

  const handleEditProvider = (provider: ModelProvider): void => {
    setEditingProvider(provider);
    setProviderFormOpen(true);
  };

  const handleProviderSave = async (p: ModelProvider): Promise<void> => {
    if (editingProvider) {
      await useSettingsStore.getState().updateProvider(editingProvider.id, p);
    } else {
      await addProvider(p);
    }
    setProviderFormOpen(false);
    setEditingProvider(undefined);
  };

  return (
    <Layout style={{ height: '100vh', overflowY: 'auto', overflowX: 'hidden', background: '#f5f5f5' }}>
      <Content style={{ maxWidth: 720, margin: '0 auto', padding: 24, width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/')}
            type="text"
          />
          <Title level={3} style={{ margin: 0 }}>
            {t('settings.title')}
          </Title>
        </div>

        <div style={{ background: '#fff', padding: 24, borderRadius: 8, marginBottom: 24 }}>
          <Title level={4}>{t('settings.language')}</Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
            {t('settings.languageDesc')}
          </Text>
          <Radio.Group
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value as AppLanguage)}
          >
            <Radio value="zh">{t('settings.chinese')}</Radio>
            <Radio value="en">{t('settings.english')}</Radio>
          </Radio.Group>
        </div>

        <div style={{ background: '#fff', padding: 24, borderRadius: 8, marginBottom: 24 }}>
          <Title level={4}>{t('settings.modelProviders')}</Title>
          <ProviderList
            onAdd={() => {
              setEditingProvider(undefined);
              setProviderFormOpen(true);
            }}
            onEdit={handleEditProvider}
          />
        </div>

        <div style={{ background: '#fff', padding: 24, borderRadius: 8, marginBottom: 24 }}>
          <Title level={4}>{t('settings.writingPreferences')}</Title>

          <div style={{ marginBottom: 16 }}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              {t('settings.stylePreference')}
            </Text>
            <Select
              value={localStyle}
              onChange={setLocalStyle}
              options={STYLE_OPTIONS}
              style={{ width: 200 }}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              {t('settings.personPreference')}
            </Text>
            <Radio.Group value={localPerson} onChange={(e) => setLocalPerson(e.target.value)}>
              <Radio value="第一人称">{t('settings.personFirst')}</Radio>
              <Radio value="第三人称">{t('settings.personThird')}</Radio>
            </Radio.Group>
          </div>

          <div style={{ marginBottom: 16 }}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              {t('settings.writingHabits')}
            </Text>
            <Checkbox.Group
              options={HABIT_OPTIONS}
              value={localHabits}
              onChange={(values) => setLocalHabits(values as string[])}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              {t('settings.extraInstructions')}
            </Text>
            <TextArea
              value={localInstructions}
              onChange={(e) => setLocalInstructions(e.target.value)}
              placeholder={t('settings.extraInstructionsPlaceholder')}
              rows={4}
            />
          </div>
        </div>

        <div style={{ background: '#fff', padding: 24, borderRadius: 8, marginBottom: 24 }}>
          <Title level={4}>{t('settings.styleFingerprint')}</Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
            {t('settings.fingerprintDesc')}
          </Text>
          <FingerprintManager />
        </div>

        <div style={{ background: '#fff', padding: 24, borderRadius: 8, marginBottom: 24 }}>
          <Title level={4}>{t('settings.about')}</Title>
          <Space direction="vertical">
            <Text>{APP_NAME}</Text>
            <Text type="secondary">{t('app.version')} {APP_VERSION}</Text>
          </Space>
        </div>

        <div style={{ textAlign: 'center' }}>
          <Button type="primary" size="large" onClick={handleSave}>
            {t('settings.saveSettings')}
          </Button>
        </div>
      </Content>

      <ProviderForm
        open={providerFormOpen}
        provider={editingProvider}
        onSave={handleProviderSave}
        onCancel={() => {
          setProviderFormOpen(false);
          setEditingProvider(undefined);
        }}
      />
    </Layout>
  );
};
