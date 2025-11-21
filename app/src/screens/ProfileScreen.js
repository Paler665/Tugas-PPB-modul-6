import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useAuth } from "../contexts/AuthContext.js";

export function ProfileScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.label}>Username</Text>
        <Text style={styles.value}>{user?.username ?? "-"}</Text>

        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f8f9fb" },
  card: { backgroundColor: "#fff", padding: 20, borderRadius: 12, elevation: 2 },
  title: { fontSize: 18, fontWeight: "600", marginBottom: 12 },
  label: { color: "#666", marginTop: 8 },
  value: { fontSize: 16, fontWeight: "500", marginTop: 4 },
  logoutButton: { marginTop: 20, backgroundColor: "#ef4444", padding: 12, borderRadius: 8, alignItems: "center" },
  logoutText: { color: "#fff", fontWeight: "600" },
});
