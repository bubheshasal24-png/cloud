
import { useEffect, useState } from "react";

import {
  Upload,
  FileText,
  Eye,
  RefreshCw,
  Cloud,
  CheckCircle,
  Clock,
  AlertCircle,
  Database,
  Search,
  HardDrive,
  ArrowRight,
  FolderOpen,
  ShieldCheck,
  X
} from "lucide-react";

import "./App.css";

const API = import.meta.env.VITE_API_URL;

function App() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);

  const fetchFiles = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API}/api/files`);

      if (!response.ok) {
        throw new Error("Unable to fetch files");
      }

      const data = await response.json();
      setFiles(data);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Please select a file first");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(
        `${API}/api/files/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Upload failed");
      }

      setMessage("File uploaded successfully!");
      setSelectedFile(null);

      const input = document.getElementById("fileInput");
      if (input) input.value = "";

      await fetchFiles();

    } catch (error) {
      setMessage(error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleView = async (key) => {
    try {
      const response = await fetch(
        `${API}/api/files/view?key=${encodeURIComponent(key)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to open file");
      }

      window.open(result.url, "_blank", "noopener,noreferrer");

    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleFileChange = (file) => {
    if (file) {
      setSelectedFile(file);
      setMessage("");
    }
  };

  const getStatus = (status) => {
    if (status === "COMPLETED") {
      return (
        <span className="status completed">
          <CheckCircle size={15} />
          Replicated
        </span>
      );
    }

    if (status === "PENDING") {
      return (
        <span className="status pending">
          <Clock size={15} />
          Pending
        </span>
      );
    }

    if (status === "FAILED") {
      return (
        <span className="status failed">
          <AlertCircle size={15} />
          Failed
        </span>
      );
    }

    return (
      <span className="status unknown">
        <Clock size={15} />
        Checking
      </span>
    );
  };

  const formatSize = (bytes = 0) => {
    if (bytes < 1024) return `${bytes} B`;

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const completed = files.filter(
    file => file.replicationStatus === "COMPLETED"
  ).length;

  const pending = files.filter(
    file => file.replicationStatus === "PENDING"
  ).length;

  const failed = files.filter(
    file => file.replicationStatus === "FAILED"
  ).length;

  const totalSize = files.reduce(
    (total, file) => total + (Number(file.size) || 0),
    0
  );

  const filteredFiles = files.filter(file =>
    file.key.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="sidebar-brand">
          <div className="logo">
            <Cloud size={25} />
          </div>

          <div>
            <h2>CloudVault</h2>
            <span>Cloud Storage</span>
          </div>
        </div>

        <div className="sidebar-menu">

          <p className="menu-label">WORKSPACE</p>

          <div className="menu-item active">
            <Database size={19} />
            Dashboard
          </div>

          <div className="menu-item">
            <FolderOpen size={19} />
            My Files
          </div>

          <p className="menu-label">CLOUD SERVICES</p>

          <div className="menu-item">
            <Cloud size={19} />
            AWS S3 Storage
          </div>

          <div className="menu-item">
            <ShieldCheck size={19} />
            Replication
          </div>

        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="online-dot"></span>
            Cloud Storage
            <span className="connected">Active</span>
          </div>

          <p>Powered by AWS</p>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        <header className="topbar">

          <div>
            <span className="breadcrumb">
              Workspace / Dashboard
            </span>
            <h1>Cloud Storage Dashboard</h1>
          </div>

          <button
            className="refresh"
            onClick={fetchFiles}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "spin" : ""}
            />
            {loading ? "Refreshing..." : "Refresh"}
          </button>

        </header>

        {/* WELCOME */}

        <section className="welcome">
          <div>
            <h2>Welcome to CloudVault 👋</h2>
            <p>
              Manage your files and monitor cross-region
              replication from one place.
            </p>
          </div>

          <div className="welcome-icon">
            <Cloud size={55} />
          </div>
        </section>

        {/* STATISTICS */}

        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon blue">
              <FileText size={22} />
            </div>
            <div>
              <p>Total Files</p>
              <h2>{files.length}</h2>
              <span>Stored in source bucket</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle size={22} />
            </div>
            <div>
              <p>Replicated</p>
              <h2>{completed}</h2>
              <span>Successfully replicated</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Clock size={22} />
            </div>
            <div>
              <p>Pending</p>
              <h2>{pending}</h2>
              <span>Waiting for replication</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">
              <HardDrive size={22} />
            </div>
            <div>
              <p>Total Storage</p>
              <h2>{formatSize(totalSize)}</h2>
              <span>Combined file size</span>
            </div>
          </div>

        </section>

        {/* REGIONS */}

        <section className="region-section">

          <div className="region-card">
            <div className="region-icon">
              <Database size={23} />
            </div>

            <div>
              <span>Source Region</span>
              <h3>Asia Pacific (Mumbai)</h3>
              <p>ap-south-1</p>
            </div>

            <span className="region-tag">Primary</span>
          </div>

          <div className="region-arrow">
            <ArrowRight size={25} />
          </div>

          <div className="region-card">
            <div className="region-icon destination">
              <Cloud size={23} />
            </div>

            <div>
              <span>Destination Region</span>
              <h3>US East (N. Virginia)</h3>
              <p>us-east-1</p>
            </div>

            <span className="region-tag replica">Replica</span>
          </div>

        </section>

        {/* UPLOAD */}

        <section className="upload-section">

          <div className="section-title">
            <div>
              <h2>Upload Files</h2>
              <p>Upload files directly to your Amazon S3 bucket.</p>
            </div>
          </div>

          <div
            className={`upload-card ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) {
                setDragging(false);
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFileChange(e.dataTransfer.files[0]);
            }}
          >

            <div className="upload-icon">
              <Upload size={30} />
            </div>

            <h3>
              {dragging ? "Drop your file here" : "Drag & Drop your files"}
            </h3>

            <p>or browse files from your computer</p>

            <input
              id="fileInput"
              type="file"
              onChange={(e) =>
                handleFileChange(e.target.files[0])
              }
            />

            {selectedFile && (
              <div className="selected-file">
                <FileText size={19} />

                <span>
                  {selectedFile.name}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    document.getElementById("fileInput").value = "";
                  }}
                  aria-label="Remove selected file"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            <button
              className="upload-button"
              onClick={handleUpload}
              disabled={uploading || !selectedFile}
            >
              <Upload size={18} />
              {uploading ? "Uploading..." : "Upload to AWS S3"}
            </button>

            <small>
              Files will be stored in the Mumbai region.
            </small>

          </div>

        </section>

        {/* MESSAGE */}

        {message && (
          <div className="message">
            <AlertCircle size={18} />
            <span>{message}</span>
            <button
              onClick={() => setMessage("")}
              aria-label="Dismiss message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* FILES */}

        <section className="files-section">

          <div className="files-heading">

            <div>
              <h2>Stored Files</h2>
              <p>Manage and monitor your uploaded files.</p>
            </div>

            <div className="search-box">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search files..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

          </div>

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>FILE NAME</th>
                  <th>FILE SIZE</th>
                  <th>REPLICATION STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan="4" className="table-empty">
                      Loading your files...
                    </td>
                  </tr>
                ) : filteredFiles.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="table-empty">
                      <FileText size={35} />
                      <p>
                        {search
                          ? "No matching files found."
                          : "No files uploaded yet."}
                      </p>
                    </td>
                  </tr>
                ) : (

                  filteredFiles.map((file) => (
                    <tr key={file.key}>

                      <td>
                        <div className="file-name">
                          <div className="file-icon">
                            <FileText size={19} />
                          </div>

                          <span>{file.key}</span>
                        </div>
                      </td>

                      <td>
                        {formatSize(file.size)}
                      </td>

                      <td>
                        {getStatus(file.replicationStatus)}
                      </td>

                      <td>
                        <button
                          className="view-button"
                          onClick={() => handleView(file.key)}
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>

                    </tr>
                  ))

                )}

              </tbody>

            </table>

          </div>

          <div className="table-footer">
            <span>
              Showing {filteredFiles.length} of {files.length} files
            </span>

            <span className="failure-count">
              <AlertCircle size={14} />
              {failed} failed replications
            </span>
          </div>

        </section>

        {/* FOOTER */}

        <footer className="footer">
          <div>
            <Cloud size={17} />
            <span>CloudVault</span>
          </div>

          <p>
            Powered by Amazon S3 Cross-Region Replication
          </p>

          <span>Secure Cloud Storage</span>
        </footer>

      </main>

    </div>
  );
}

export default App;
