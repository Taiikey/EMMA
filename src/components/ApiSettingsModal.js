import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getApiConfig, updateApiConfig } from '../config/apiConfig';
import { COLORS } from '../constants/eventConstants';
import { resetMockEventsStore } from '../services/apiClient';

export default function ApiSettingsModal({ visible, onClose, onSaved }) {
  const [useMockData, setUseMockData] = useState(true);
  const [baseUrl, setBaseUrl] = useState('');
  const [urlError, setUrlError] = useState('');

  useEffect(() => {
    if (visible) {
      const config = getApiConfig();
      setUseMockData(config.useMockData);
      setBaseUrl(config.baseUrl);
      setUrlError('');
    }
  }, [visible]);

  const handleSave = () => {
    const trimmedUrl = baseUrl.trim().replace(/\/+$/, '');
    if (!useMockData && !/^https?:\/\/.+/.test(trimmedUrl)) {
      setUrlError('Enter a valid URL starting with http:// or https://');
      return;
    }

    updateApiConfig({
      useMockData,
      baseUrl: trimmedUrl || getApiConfig().baseUrl,
    });
    onSaved?.();
    onClose();
  };

  const handleResetDemoData = () => {
    resetMockEventsStore();
    if (!useMockData) {
      setUseMockData(true);
    }
    updateApiConfig({ useMockData: true });
    onSaved?.();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>API Connection Settings</Text>
          <Text style={styles.subtitle}>
            Use Demo Mode for offline testing, or switch off Demo Mode to connect via
            Axios to your ASP.NET Core Web API.
          </Text>

          <View style={styles.switchRow}>
            <View style={styles.switchTextWrap}>
              <Text style={styles.switchLabel}>Demo Mode (Sample Data)</Text>
              <Text style={styles.switchHint}>
                {useMockData
                  ? 'Using local sample events via Axios mock adapter'
                  : 'Sending real HTTP requests to ASP.NET Core API'}
              </Text>
            </View>
            <Switch
              value={useMockData}
              onValueChange={(value) => {
                setUseMockData(value);
                setUrlError('');
              }}
              trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
              thumbColor={useMockData ? COLORS.primaryLight : '#F8FAFC'}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>EventManagerAPI Base URL</Text>
            <TextInput
              style={[
                styles.input,
                useMockData && styles.inputMuted,
                urlError && styles.inputError,
              ]}
              value={baseUrl}
              onChangeText={(text) => {
                setBaseUrl(text);
                setUrlError('');
              }}
              placeholder="http://10.0.2.2:5000"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
            {urlError ? <Text style={styles.errorText}>{urlError}</Text> : null}
            <Text style={styles.urlHelper}>
              Note: Swagger uses https://localhost:7106, but physical phones require an HTTP dev URL (from launchSettings.json) or a trusted certificate.
            </Text>

            <View style={styles.presetsRow}>
              <Pressable
                onPress={() => setBaseUrl('http://10.0.2.2:5000')}
                style={styles.presetChip}
              >
                <Text style={styles.presetText}>Emulator (10.0.2.2:5000)</Text>
              </Pressable>
              <Pressable
                onPress={() => setBaseUrl('http://127.0.0.1:5000')}
                style={styles.presetChip}
              >
                <Text style={styles.presetText}>USB Reverse (127.0.0.1:5000)</Text>
              </Pressable>
            </View>
          </View>

          {useMockData ? (
            <Pressable onPress={handleResetDemoData} style={styles.resetButton}>
              <Text style={styles.resetButtonText}>Reset Sample Events</Text>
            </Pressable>
          ) : null}

          <View style={styles.actionsRow}>
            <Pressable onPress={onClose} style={[styles.btn, styles.cancelBtn]}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable onPress={handleSave} style={[styles.btn, styles.applyBtn]}>
              <Text style={styles.applyText}>Apply</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 28,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 6,
    lineHeight: 19,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginTop: 16,
    gap: 12,
  },
  switchTextWrap: {
    flex: 1,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  switchHint: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  fieldGroup: {
    marginTop: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  inputMuted: {
    opacity: 0.75,
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.danger,
    marginTop: 5,
  },
  urlHelper: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 6,
    lineHeight: 16,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  presetChip: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  resetButton: {
    marginTop: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  btn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  applyBtn: {
    backgroundColor: COLORS.primaryLight,
  },
  applyText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
});
