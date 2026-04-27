import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function ModalScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rider modal</Text>
      <Text style={styles.subtitle}>
        This route is back in place so Expo Router can resolve the stack
        correctly.
      </Text>
      <Link href="/home" dismissTo style={styles.link}>
        Back to booking
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#140B0F",
  },
  title: {
    color: "#FFF7F7",
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    marginTop: 12,
    color: "#D8B4B8",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  link: {
    marginTop: 18,
    color: "#F97393",
    fontSize: 15,
    fontWeight: "700",
  },
});
