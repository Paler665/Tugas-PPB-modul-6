import { useCallback, useEffect, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useMqttSensor } from "../hooks/useMqttSensor.js";
import { Api } from "../services/api.js";
import { DataTable } from "../components/DataTable.js";
import { SafeAreaView } from "react-native-safe-area-context";

export function MonitoringScreen() {
  const { temperature, timestamp, connectionState, error: mqttError } = useMqttSensor();
  const [readings, setReadings] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [apiError, setApiError] = useState(null);

  const fetchReadings = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const data = await Api.getSensorReadings();
      setReadings(data ?? []);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Reset to first page whenever readings or pageSize change
  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  useFocusEffect(
    useCallback(() => {
      fetchReadings();
    }, [fetchReadings])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchReadings();
    } finally {
      setRefreshing(false);
    }
  }, [fetchReadings]);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 96 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Realtime Temperature</Text>
        <View style={styles.valueRow}>
          <Text style={styles.temperatureText}>
            {typeof temperature === "number" ? `${temperature.toFixed(2)}°C` : "--"}
          </Text>
        </View>
        <Text style={styles.metaText}>MQTT status: {connectionState}</Text>
        {timestamp && (
          <Text style={styles.metaText}>
            Last update: {new Date(timestamp).toLocaleString()}
          </Text>
        )}
        {mqttError && <Text style={styles.errorText}>MQTT error: {mqttError}</Text>}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Triggered Readings History</Text>
        {loading && <ActivityIndicator />}
      </View>
      {apiError && <Text style={styles.errorText}>Failed to load history: {apiError}</Text>}
      {/* Pagination controls and paged data */}
      <DataTable
        columns={[
          {
            key: "recorded_at",
            title: "Timestamp",
            render: (value) => (value ? new Date(value).toLocaleString() : "--"),
          },
          {
            key: "temperature",
            title: "Temperature (°C)",
            render: (value) =>
              typeof value === "number" ? `${Number(value).toFixed(2)}` : "--",
          },
          {
            key: "threshold_value",
            title: "Threshold (°C)",
            render: (value) =>
              typeof value === "number" ? `${Number(value).toFixed(2)}` : "--",
          },
        ]}
        data={readings.slice((page - 1) * pageSize, page * pageSize)}
        keyExtractor={(item) => item.id}
      />

      <View style={styles.paginationRow}>
        <View style={styles.pageControls}>
          <TouchableOpacity
            style={[styles.pageButton, page === 1 && styles.disabledButton]}
            disabled={page === 1}
            onPress={() => setPage((p) => Math.max(1, p - 1))}
          >
            <Text style={styles.pageButtonText}>{"< Prev"}</Text>
          </TouchableOpacity>

          <Text style={styles.pageInfo}>
            Page {readings.length ? page : 0} of {Math.max(1, Math.ceil(readings.length / pageSize) || 1)}
          </Text>

          <TouchableOpacity
            style={[
              styles.pageButton,
              page >= Math.ceil(readings.length / pageSize) && styles.disabledButton,
            ]}
            disabled={page >= Math.ceil(readings.length / pageSize)}
            onPress={() => setPage((p) => p + 1)}
          >
            <Text style={styles.pageButtonText}>{"Next >"}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.pageSizeControls}>
          <Text style={styles.pageSizeLabel}>Per halaman:</Text>
          {[5, 10, 20].map((size) => (
            <TouchableOpacity
              key={size}
              style={[
                styles.sizeButton,
                pageSize === size && styles.sizeButtonActive,
              ]}
              onPress={() => setPageSize(size)}
            >
              <Text style={[styles.sizeButtonText, pageSize === size && styles.sizeButtonTextActive]}>{size}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fb",
    padding: 16,
  },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  temperatureText: {
    fontSize: 48,
    fontWeight: "700",
    color: "#ff7a59",
  },
  metaText: {
    marginTop: 8,
    color: "#555",
  },
  errorText: {
    marginTop: 8,
    color: "#c82333",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  paginationRow: {
    marginTop: 12,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pageControls: {
    flexDirection: "row",
    alignItems: "center",
  },
  pageButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#eef2f7",
    borderRadius: 6,
    marginHorizontal: 6,
  },
  disabledButton: {
    opacity: 0.4,
  },
  pageButtonText: {
    fontSize: 14,
    color: "#007bff",
  },
  pageInfo: {
    fontSize: 14,
  },
  pageSizeControls: {
    flexDirection: "row",
    alignItems: "center",
  },
  pageSizeLabel: {
    marginRight: 8,
    color: "#555",
  },
  sizeButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#ddd",
    marginHorizontal: 4,
  },
  sizeButtonActive: {
    backgroundColor: "#007bff",
    borderColor: "#007bff",
  },
  sizeButtonText: {
    color: "#333",
  },
  sizeButtonTextActive: {
    color: "#fff",
  },
});
