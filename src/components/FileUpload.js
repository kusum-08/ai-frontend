import { useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  IconButton,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  useMediaQuery,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import { uploadPdf, getPdfHistory, deletePdf } from "../services/api";
import Loader from "./Loader";

export default function FileUpload() {
  const [file, setFile] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState({ open: false, message: "" });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });
  const fileInputRef = useRef(null);
  const isMobile = useMediaQuery("(max-width:600px)");

  const fetchUploads = async () => {
    try {
      const res = await getPdfHistory();
      setHistory(res.data);
    } catch (err) {
      setSnack({ open: true, message: "Failed to fetch uploads" });
    }
  };

  useEffect(() => {
    fetchUploads();
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile?.type === "application/pdf") {
      setFile(droppedFile);
    } else {
      setSnack({ open: true, message: "Only PDF files are allowed." });
    }
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile?.type === "application/pdf") {
      setFile(selectedFile);
    } else {
      setSnack({ open: true, message: "Only PDF files are allowed." });
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("pdf", file);
      await uploadPdf(formData);
      setSnack({ open: true, message: "File uploaded successfully!" });
      setFile(null);
      fetchUploads();
    } catch (err) {
      setSnack({ open: true, message: "Upload failed." });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deletePdf(deleteDialog.id);
      setSnack({ open: true, message: "Deleted successfully!" });
      fetchUploads();
    } catch (err) {
      setSnack({ open: true, message: "Delete failed." });
    } finally {
      setDeleteDialog({ open: false, id: null });
    }
  };

  return (
    <Box p={2}>
      <Typography variant="h4" gutterBottom>
        📄 Upload PDF & Get Summary
      </Typography>

      <Paper
        elevation={4}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current.click()}
        sx={{
          p: isMobile ? 2 : 4,
          mt: 2,
          textAlign: "center",
          border: "2px dashed #90caf9",
          bgcolor: "#e3f2fd",
          cursor: "pointer",
          transition: "all 0.3s",
          "&:hover": {
            bgcolor: "#bbdefb",
          },
        }}
      >
        <UploadFileIcon sx={{ fontSize: 50, color: "#1976d2" }} />
        <Typography variant="body1" sx={{ mt: 1 }}>
          {file ? file.name : "Drag & drop a PDF here or click to select"}
        </Typography>

        <Button
          variant="contained"
          onClick={(e) => {
            e.stopPropagation();
            handleUpload();
          }}
          disabled={!file || loading}
          sx={{ mt: 2 }}
        >
          Upload & Summarize
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          style={{ display: "none" }}
          onChange={handleFileSelect}
        />
      </Paper>

      {loading && <Loader />}

      <Typography variant="h5" mt={5} mb={2}>
        🕘 Upload History
      </Typography>

      <Grid container spacing={2}>
        {history.map((item, i) => (
          <Grid item xs={12} sm={6} md={4} key={i}>
            <Paper elevation={3} sx={{ p: 2, position: "relative" }}>
              <Typography variant="subtitle1" noWrap>
                📎 {item.filename}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                📝 {item.summary?.substring(0, 150)}...
              </Typography>
              <IconButton
                aria-label="delete"
                sx={{ position: "absolute", top: 8, right: 8 }}
                onClick={() => setDeleteDialog({ open: true, id: item._id })}
              >
                <DeleteIcon color="error" />
              </IconButton>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Snackbar */}
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack({ open: false, message: "" })}
        message={snack.message}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, id: null })}
      >
        <DialogTitle>Delete Confirmation</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this PDF and its summary?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>
            Cancel
          </Button>
          <Button color="error" onClick={handleDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
