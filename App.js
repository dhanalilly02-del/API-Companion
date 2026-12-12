
import React, { useState, useRef, useEffect } from 'react';

import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('http://');
  const [body, setBody] = useState('{\n  "name": "Dhana",\n  "email": "dhana@example.com"\n}');
  const [response, setResponse] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  const controllerRef = useRef(null);

  // Load saved request history
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const savedHistory = await AsyncStorage.getItem('requestHistory');

        if (savedHistory) {
          setHistory(JSON.parse(savedHistory));
        }
      } catch (err) {
        console.log('History loading error:', err);
      }
    };

    loadHistory();
  }, []);

  // Send API request
  const sendRequest = async () => {
    if (!url.trim() || url.trim() === 'http://') {
      setError('Please enter a valid API URL.');
      return;
    }

    if (!/^https?:\/\/\S+$/i.test(url.trim())) {
      setError('URL must start with http:// or https://');
      return;
    }

    let parsedBody;

    if (method === 'POST') {
      try {
        parsedBody = JSON.parse(body);
      } catch {
        setError('Invalid JSON. Please check your request body.');
        return;
      }
    }

    setError('');
    setResponse('');
    setStatus('');
    setLoading(true);

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const options = {
        method,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
      };

      if (method === 'POST') {
        options.body = JSON.stringify(parsedBody);
      }

      const result = await fetch(url.trim(), options);
      const responseText = await result.text();

      setStatus(`${result.status} ${result.statusText}`);

      try {
        setResponse(
          JSON.stringify(JSON.parse(responseText), null, 2)
        );
      } catch {
        setResponse(responseText || 'Empty response body');
      }

      // Save request history
      const responseData = {
        id: Date.now().toString(),
        method: method,
        url: url.trim(),
        status: result.status,
        time: new Date().toLocaleString(),
      };

      const updatedHistory = [
        responseData,
        ...history,
      ].slice(0, 10);

      setHistory(updatedHistory);

      try {
        await AsyncStorage.setItem(
          'requestHistory',
          JSON.stringify(updatedHistory)
        );
      } catch (storageError) {
        console.log('History saving error:', storageError);
      }

    } catch (err) {
      if (err.name === 'AbortError') {
        setError('Request cancelled by user.');
      } else {
        setError('Request failed: ' + err.message);
      }
    } finally {
      setLoading(false);
      controllerRef.current = null;
    }
  };

  // Cancel API request
  const cancelRequest = () => {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#101B36" barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.logo}>API Companion</Text>
        <Text style={styles.subtitle}>
          Your mobile API testing tool
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Create Request</Text>

        <Text style={styles.label}>Request Method</Text>

        <View style={styles.methods}>
          {['GET', 'POST'].map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.methodButton,
                method === item && styles.selectedMethod,
              ]}
              onPress={() => {
                setMethod(item);
                setError('');
              }}
            >
              <Text
                style={[
                  styles.methodText,
                  method === item && styles.selectedMethodText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>API Endpoint URL</Text>

        <TextInput
          style={styles.input}
          value={url}
          onChangeText={setUrl}
          placeholder="Enter API URL"
          placeholderTextColor="#888"
          autoCapitalize="none"
          keyboardType="url"
        />

        {method === 'POST' && (
          <>
            <Text style={styles.label}>Request Body (JSON)</Text>

            <TextInput
              style={[styles.input, styles.bodyInput]}
              value={body}
              onChangeText={setBody}
              multiline
              autoCapitalize="none"
              placeholder="Enter JSON data"
              placeholderTextColor="#888"
            />
          </>
        )}

        <TouchableOpacity
          style={[styles.sendButton, loading && styles.disabled]}
          onPress={sendRequest}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.sendText}>Send Request</Text>
          )}
        </TouchableOpacity>

        {loading && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={cancelRequest}
          >
            <Text style={styles.cancelText}>Cancel Request</Text>
          </TouchableOpacity>
        )}

        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.responseHeader}>
          <Text style={styles.sectionTitle}>API Response</Text>

          {status !== '' && (
            <Text style={styles.status}>{status}</Text>
          )}
        </View>

        <View style={styles.responseBox}>
          <Text style={styles.responseText}>
            {response || 'Your API response will appear here.'}
          </Text>
        </View>

        {/* Request History */}
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Request History</Text>

          {history.length === 0 ? (
            <Text style={styles.historyText}>
              No previous requests.
            </Text>
          ) : (
            history.map((item) => (
              <View key={item.id} style={styles.historyCard}>
                <Text style={styles.historyMethod}>
                  {item.method}
                </Text>

                <Text style={styles.historyText}>
                  {item.url}
                </Text>

                <Text style={styles.historyText}>
                  Status: {item.status}
                </Text>

                <Text style={styles.historyText}>
                  {item.time}
                </Text>
              </View>
            ))
          )}
        </View>

        <Text style={styles.footer}>
          API Companion • Mobile Testing Utility
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F5FA',
  },

  header: {
    backgroundColor: '#101B36',
    padding: 24,
    paddingTop: 35,
  },

  logo: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#C6D2EA',
    fontSize: 13,
    marginTop: 6,
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  sectionTitle: {
    color: '#172541',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 16,
  },

  label: {
    color: '#34415B',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 9,
    marginTop: 14,
  },

  methods: {
    flexDirection: 'row',
    gap: 12,
  },

  methodButton: {
    flex: 1,
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DCE2ED',
  },

  selectedMethod: {
    backgroundColor: '#1769E0',
    borderColor: '#1769E0',
  },

  methodText: {
    fontWeight: 'bold',
    color: '#34415B',
  },

  selectedMethodText: {
    color: '#FFFFFF',
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE2ED',
    borderRadius: 10,
    padding: 14,
    color: '#172541',
    fontSize: 14,
  },

  bodyInput: {
    minHeight: 110,
    textAlignVertical: 'top',
    fontFamily: 'monospace',
  },

  sendButton: {
    backgroundColor: '#1769E0',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },

  disabled: {
    opacity: 0.7,
  },

  sendText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  cancelButton: {
    backgroundColor: '#FCE8E8',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 10,
  },

  cancelText: {
    color: '#B42318',
    fontWeight: 'bold',
  },

  errorBox: {
    backgroundColor: '#FCE8E8',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },

  errorText: {
    color: '#B42318',
    fontSize: 13,
  },

  responseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 28,
  },

  status: {
    color: '#13834A',
    fontWeight: 'bold',
    fontSize: 13,
  },

  responseBox: {
    backgroundColor: '#101B36',
    borderRadius: 10,
    padding: 16,
    minHeight: 130,
  },

  responseText: {
    color: '#D5E6FF',
    fontSize: 13,
    fontFamily: 'monospace',
  },

  historySection: {
    marginTop: 25,
  },

  historyCard: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#DCE2ED',
  },

  historyMethod: {
    color: '#1769E0',
    fontWeight: 'bold',
    marginBottom: 5,
  },

  historyText: {
    color: '#34415B',
    fontSize: 12,
    marginTop: 3,
  },

  footer: {
    color: '#8993A5',
    textAlign: 'center',
    marginTop: 28,
    fontSize: 12,
  },
});
