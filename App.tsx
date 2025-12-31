import React, { useState } from "react";
import {
  SafeAreaView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import Clipboard from "@react-native-clipboard/clipboard";
import { MathJaxSvg } from "react-native-mathjax-html-to-svg";


const OPENAI_API_KEY =
  "";

type RenderButtonProps = {
  label: string;
  onPress: () => void | Promise<void>;
};

const App = () => {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPage, setShowPage] = useState<"home" | "result">("home");

  // MAIN AI HANDLER
  const askTuringAI = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setResult("");

    const prompt = `
You are Turing AI — a mathematics engine.
Always format ALL equations using LaTeX inside $$...$$ blocks.
Always format steps in clean markdown.

User request:
${query}
`;

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You generate math challenges and solutions in Markdown + LaTeX. All math must be in $$...$$.",
            },
            { role: "user", content: prompt },
          ],
          max_tokens: 4096,
        }),
      });

      const data = await response.json();
      setResult(data?.choices?.[0]?.message?.content ?? "Error generating response.");
      setShowPage("result");
    } catch (error) {
      setResult("⚠️ Error — check internet or API key.");
      setShowPage("result");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    Clipboard.setString(result);
    Alert.alert("Copied!");
  };

  const RenderButton: React.FC<RenderButtonProps> = ({ label, onPress }) => (
    <TouchableOpacity
      style={[styles.button, loading && { opacity: 0.5 }]}
      onPress={onPress}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#0A1A2F" />
      ) : (
        <Text style={styles.buttonText}>{label}</Text>
      )}
    </TouchableOpacity>
  );

  // HOME SCREEN
  if (showPage === "home") {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.header}>Turing AI</Text>
        <Text style={styles.subHeader}>Daily Smart Math Challenges</Text>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <View style={styles.card}>
            <ScrollView>
              <TextInput
                style={styles.input}
                placeholder="Ask for algebra, calculus, logic problems..."
                placeholderTextColor="#8DD4FF"
                multiline
                value={query}
                onChangeText={setQuery}
              />
            </ScrollView>

            <RenderButton label="Generate Challenge" onPress={askTuringAI} />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // RESULT SCREEN
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => setShowPage("home")}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={copyToClipboard}>
          <Text style={styles.copyBtn}>Copy</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.outputCard} showsVerticalScrollIndicator={false}>
        <MathJaxSvg
          fontSize={18}
          color="#E5F6FF"
        >
          {result}
        </MathJaxSvg>
      </ScrollView>
    </SafeAreaView>
  );
};

export default App;

//
// ----------------- STYLES -----------------
//
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A1A2F",
    paddingHorizontal: 16,
  },

  header: {
    fontSize: 32,
    fontWeight: "800",
    color: "#12C2E9",
    textAlign: "center",
    marginTop: 22,
  },

  subHeader: {
    fontSize: 16,
    color: "#9BC9E4",
    textAlign: "center",
    marginBottom: 24,
  },

  card: {
    backgroundColor: "#1B2D44",
    padding: 16,
    borderRadius: 14,
    flex: 1,
    borderWidth: 1,
    borderColor: "#3A7BD5",
  },

  input: {
    minHeight: 160,
    color: "#E5F6FF",
    fontSize: 16,
    lineHeight: 22,
  },

  button: {
    backgroundColor: "#00FFA3",
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 20,
    alignItems: "center",
  },

  buttonText: {
    color: "#0A1A2F",
    fontSize: 17,
    fontWeight: "700",
  },

  outputCard: {
    backgroundColor: "#1B2D44",
    padding: 16,
    borderRadius: 14,
    flex: 1,
  },

  backBtn: {
    fontSize: 18,
    color: "#12C2E9",
  },

  copyBtn: {
    fontSize: 18,
    color: "#12C2E9",
  },

  outputText: {
    color: "#E5F6FF",
    fontSize: 16,
    lineHeight: 24,
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 20,
  },
});
