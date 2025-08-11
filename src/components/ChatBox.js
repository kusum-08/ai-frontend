import { useState, useEffect } from "react";
import { askQuestion, getChatHistory } from "../services/api";
import { Box, TextField, Button, Typography } from "@mui/material";
import Loader from "./Loader";

export default function ChatBox() {
  const [question, setQuestion] = useState("");
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchChats = async () => {
    const res = await getChatHistory();
    setChats(res.data);
  };

  useEffect(() => {
    fetchChats();
  }, []);

  const handleAsk = async () => {
    if (!question.trim()) return;
    setLoading(true);
    const res = await askQuestion(question);
    setChats([res.data, ...chats]);
    setQuestion("");
    setLoading(false);
  };

  return (
    <Box p={2}>
      <Typography variant="h5">💬 Ask AI Anything</Typography>
      <Box display="flex" gap={2} my={2}>
        <TextField
          label="Enter your question"
          fullWidth
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <Button variant="contained" onClick={handleAsk}>
          Ask
        </Button>
      </Box>

      {loading && <Loader />}

      {chats.map((chat, i) => (
        <Box key={i} my={2} p={2} border="1px solid #ccc" borderRadius={2}>
          <Typography fontWeight="bold">Q: {chat.question}</Typography>
          <Typography>A: {chat.answer}</Typography>
        </Box>
      ))}
    </Box>
  );
}
