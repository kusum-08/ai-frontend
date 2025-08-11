import React, { useState, useRef } from "react";
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Avatar,
  Grid,
  Paper,
  TextField,
  Stack,
  Collapse,
  Tooltip,
  Divider,
} from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import SendIcon from "@mui/icons-material/Send";
import DeleteIcon from "@mui/icons-material/Delete";
import DownloadIcon from "@mui/icons-material/Download";
import ArticleIcon from "@mui/icons-material/Article";
import { useNavigate } from "react-router-dom";

import {
  askQuestion,
  getChatHistory,
  uploadPdf,
  getPdfHistory,
  deleteChat,
  deletePdf,
  downloadPdfSummary,
} from "../services/api";

import Loader from "./Loader";

export default function UnifiedAI() {
  // States same as before
  const [expandedPdfIndex, setExpandedPdfIndex] = useState(null);
  const [chats, setChats] = useState([]);
  const [pdfs, setPdfs] = useState([]);
  const [question, setQuestion] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const fetchAll = async () => {
    try {
      const [chatRes, pdfRes] = await Promise.all([
        getChatHistory(),
        getPdfHistory(),
      ]);
      setChats(chatRes.data || []);
      setPdfs(pdfRes.data || []);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  React.useEffect(() => {
    fetchAll();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleAsk = async () => {
    if (!question.trim()) return;
    setLoading(true);
    try {
      const res = await askQuestion(question);
      setChats((prev) => [res.data, ...prev]);
      setQuestion("");
    } catch (err) {
      console.error("Ask error:", err);
      alert("Failed to send question. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteChat = async (id) => {
    if (!window.confirm("Delete this chat?")) return;
    setActionLoadingId(id);
    try {
      await deleteChat(id);
      setChats((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      console.error("Delete chat error:", err);
      alert("Could not delete chat.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f && f.type === "application/pdf") setFile(f);
    else alert("Please drop a PDF file.");
  };

  const handleFileSelect = (e) => {
    const f = e.target.files?.[0];
    if (f && f.type === "application/pdf") setFile(f);
    else alert("Only PDF files are allowed.");
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("pdf", file);
      const res = await uploadPdf(fd);
      if (res.data) setPdfs((prev) => [res.data, ...prev]);
      setFile(null);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Failed to upload. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePdf = async (id) => {
    if (!window.confirm("Delete this PDF and its summary?")) return;
    setActionLoadingId(id);
    try {
      await deletePdf(id);
      setPdfs((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error("Delete pdf error:", err);
      alert("Could not delete PDF.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDownloadSummary = async (id, filename) => {
    setActionLoadingId(id);
    try {
      const res = await downloadPdfSummary(id);
      const blob = new Blob([res.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${filename}-summary.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
      alert("Download failed.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const toggleExpandPdf = (index) => {
    setExpandedPdfIndex((prev) => (prev === index ? null : index));
  };

  const ChatEmpty = () => (
    <Paper sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
      <Typography variant="h6">No chats yet</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        Ask a question to start a conversation with the AI.
      </Typography>
    </Paper>
  );

  const PdfEmpty = () => (
    <Paper sx={{ p: 4, textAlign: "center", borderRadius: 2 }}>
      <ArticleIcon sx={{ fontSize: 48, color: "primary.main" }} />
      <Typography variant="h6" sx={{ mt: 1 }}>
        No PDFs yet
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        Upload a PDF to get a summary. Summaries are saved privately to your
        account.
      </Typography>
    </Paper>
  );

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "linear-gradient(135deg,#e9efff,#f7f9fc)",
        pb: 6,
      }}
    >
      {/* Top bar */}
      <AppBar position="sticky" sx={{ bgcolor: "#5b21b6", boxShadow: 6 }}>
        <Toolbar
          sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
        >
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: "#7c3aed" }}>AI</Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                AI Assistant
              </Typography>
              <Typography
                variant="caption"
                color="inherit"
                sx={{ opacity: 0.9 }}
              >
                PDF summary • Private chats
              </Typography>
            </Box>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              startIcon={<LogoutIcon />}
              onClick={handleLogout}
              variant="contained"
              sx={{ bgcolor: "#ef4444", "&:hover": { bgcolor: "#f87171" } }}
            >
              Logout
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Main content: PDFs and Chat side by side */}
      <Box sx={{ maxWidth: 1200, mx: "auto", mt: 4, px: 2 }}>
        <Grid container spacing={3}>
          {/* Left side: PDF upload + summaries */}
          <Grid item xs={12} md={5}>
            <Paper
              elevation={3}
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop}
              sx={{
                p: 3,
                borderRadius: 2,
                textAlign: "center",
                bgcolor: "#fff",
                cursor: "pointer",
                transition: "transform .15s",
                "&:hover": { transform: "translateY(-4px)" },
                mb: 3,
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <CloudUploadIcon sx={{ fontSize: 42, color: "#6d28d9" }} />
              <Typography variant="subtitle1" sx={{ mt: 1, fontWeight: 600 }}>
                Drag & drop PDF
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Or click to choose file
              </Typography>

              <Box sx={{ mt: 2 }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  style={{ display: "none" }}
                  onChange={handleFileSelect}
                />
                <Button
                  variant="contained"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUpload();
                  }}
                  disabled={!file || loading}
                  sx={{ bgcolor: "#6d28d9", mt: 1 }}
                >
                  {loading ? "Processing..." : "Upload & Summarize"}
                </Button>
              </Box>

              {file && (
                <Typography variant="caption" sx={{ display: "block", mt: 1 }}>
                  Selected: {file.name}
                </Typography>
              )}
            </Paper>

            <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
              Your Summaries
            </Typography>

            {pdfs.length === 0 ? (
              <PdfEmpty />
            ) : (
              <Stack spacing={1}>
                {pdfs.map((p, idx) => (
                  <Paper key={p._id} sx={{ p: 1.5, borderRadius: 2 }}>
                    <Box display="flex" alignItems="flex-start" gap={1.5}>
                      <Avatar
                        sx={{ bgcolor: "#c7b2ff", width: 40, height: 40 }}
                      >
                        <ArticleIcon />
                      </Avatar>
                      <Box flex={1}>
                        <Typography sx={{ fontWeight: 700 }}>
                          {p.filename}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(p.createdAt).toLocaleString()}
                        </Typography>

                        <Box mt={1} display="flex" gap={1}>
                          <Button
                            size="small"
                            onClick={() => toggleExpandPdf(idx)}
                            sx={{ textTransform: "none" }}
                          >
                            {expandedPdfIndex === idx ? "Hide" : "View"}
                          </Button>

                          <Tooltip title="Download summary">
                            <span>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  handleDownloadSummary(p._id, p.filename)
                                }
                                disabled={actionLoadingId === p._id}
                              >
                                <DownloadIcon />
                              </IconButton>
                            </span>
                          </Tooltip>

                          <Tooltip title="Delete">
                            <span>
                              <IconButton
                                size="small"
                                onClick={() => handleDeletePdf(p._id)}
                                disabled={actionLoadingId === p._id}
                              >
                                <DeleteIcon color="error" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Box>

                        <Collapse in={expandedPdfIndex === idx} sx={{ mt: 1 }}>
                          <Paper
                            elevation={0}
                            sx={{
                              p: 1,
                              bgcolor: "#f8fafc",
                              borderRadius: 1,
                              whiteSpace: "pre-line",
                            }}
                          >
                            <Typography variant="body2">{p.summary}</Typography>
                          </Paper>
                        </Collapse>
                      </Box>
                    </Box>
                  </Paper>
                ))}
              </Stack>
            )}
          </Grid>

          {/* Right side: Chat */}
          <Grid item xs={12} md={7}>
            <Paper
              elevation={3}
              sx={{
                p: 3,
                borderRadius: 2,
                minHeight: 600,
                display: "flex",
                flexDirection: "column",
                bgcolor: "#fff",
              }}
            >
              <Box sx={{ flex: 1, overflowY: "auto", pr: 1 }}>
                {chats.length === 0 ? (
                  <Box sx={{ mt: 6 }}>
                    <ChatEmpty />
                  </Box>
                ) : (
                  <Stack spacing={2}>
                    {chats.map((c, i) => {
                      // Alternate chat bubble style for AI and user
                      const isUser = i % 2 === 0 ? false : true;
                      return (
                        <Box
                          key={c._id}
                          sx={{
                            alignSelf: isUser ? "flex-end" : "flex-start",
                            maxWidth: "85%",
                            background: isUser
                              ? "linear-gradient(90deg,#6d28d9,#8b5cf6)"
                              : "#f1f5f9",
                            color: isUser ? "#fff" : "inherit",
                            p: 2,
                            borderRadius: 2,
                            boxShadow: 2,
                          }}
                        >
                          <Typography sx={{ fontWeight: 700, mb: 0.5 }}>
                            Q: {c.question}
                          </Typography>
                          <Typography sx={{ whiteSpace: "pre-line" }}>
                            A: {c.answer}
                          </Typography>

                          <Box display="flex" justifyContent="flex-end" mt={1}>
                            <Tooltip title="Delete chat">
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteChat(c._id)}
                                disabled={actionLoadingId === c._id}
                                sx={{ bgcolor: "transparent" }}
                              >
                                <DeleteIcon fontSize="small" color="error" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </Box>
                      );
                    })}
                  </Stack>
                )}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box display="flex" gap={1} alignItems="center">
                <TextField
                  placeholder="Type your question..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  fullWidth
                  size="small"
                />
                <Button
                  variant="contained"
                  onClick={handleAsk}
                  endIcon={<SendIcon />}
                  sx={{ bgcolor: "#6d28d9" }}
                  disabled={loading}
                >
                  {loading ? "Thinking..." : "Send"}
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {loading && (
        <Box sx={{ position: "fixed", right: 16, bottom: 16 }}>
          <Loader />
        </Box>
      )}
    </Box>
  );
}
