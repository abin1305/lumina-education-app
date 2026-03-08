import React from "react";
import { Video } from "lucide-react";

interface SessionData {
  sessionName: string;
  sessionDuration: string;
  sessionVideo: string; // Now a URL string
  pdfNotes: string; // Now a URL string
}

interface Props {
  onClose: () => void;
  onSave: (data: SessionData) => void;
}

const Session: React.FC<Props> = ({ onClose, onSave }) => {
  const [sessionName, setSessionName] = React.useState("");
  const [sessionDuration, setSessionDuration] = React.useState("");
  const [sessionVideo, setSessionVideo] = React.useState<File | null>(null);
  const [pdfNotes, setPdfNotes] = React.useState<File | null>(null);
  const [videoUrl, setVideoUrl] = React.useState("");
  const [pdfUrl, setPdfUrl] = React.useState("");
  const [uploading, setUploading] = React.useState(false);

  const uploadFile = async (file: File, fieldName: string) => {
    const formData = new FormData();
    formData.append(fieldName, file);

    try {
      console.log(`Uploading ${fieldName}...`);
      const response = await fetch("http://localhost:5000/api/courses/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        console.log(`Upload successful:`, data);
        return data[fieldName === 'video' ? 'videoUrl' : 'pdfUrl'];
      } else {
        const errorText = await response.text();
        console.error(`Upload failed for ${fieldName}:`, errorText);
        return "";
      }
    } catch (error) {
      console.error(`Upload error for ${fieldName}:`, error);
      return "";
    }
  };

  const handleSubmit = () => {
    console.log("Adding session");
    if (!onSave) {
      console.error("Session used without onSave prop");
    }
    if (typeof onSave !== "function") {
      console.error("❌ onSave is NOT a function:", onSave);
      return;
    }
    onSave({
      sessionName,
      sessionDuration,
      sessionVideo: videoUrl, // Pass URL instead of File
      pdfNotes: pdfUrl, // Pass URL instead of File
    });
    
    console.log("Session Data:", {
      sessionName,
      sessionDuration,
      sessionVideo: videoUrl,
      pdfNotes: pdfUrl,
    });
    

    onClose(); // close popup after save
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-md w-[600px] p-6">
          <h4 className="font-medium mb-4">Session Name</h4>
          <input
            className="border rounded-md px-3 py-2 w-full mb-4"
            value={sessionName}
            onChange={(e) => setSessionName(e.target.value)}
          />

          <h4 className="font-medium mb-4">Session Duration</h4>
          <input
            className="border rounded-md px-3 py-2 w-full mb-4"
            value={sessionDuration}
            onChange={(e) => setSessionDuration(e.target.value)}
          />

          <h4 className="font-medium mb-4">Session Video</h4>
        <div className="relative mb-4">
  <Video className="absolute left-3 top-3 text-gray-400" />

  <input
    type="file"
    accept="video/*"
    className="w-full border pl-10 px-3 py-2 rounded-md"
    onChange={async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setSessionVideo(file);
      setUploading(true);
      const url = await uploadFile(file, 'video');
      setVideoUrl(url);
      setUploading(false);
    }}
  />
</div>


          <h4 className="font-medium mb-4">PDF Notes</h4>
          <input
            type="file"
            accept="application/pdf"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;

              setPdfNotes(file);
              setUploading(true);
              const url = await uploadFile(file, 'pdf');
              setPdfUrl(url);
              setUploading(false);
            }}
            className="border rounded-md px-3 py-2 w-full mb-4"
          />

          <div className="flex justify-end gap-2 mt-6">
            <button onClick={onClose} className="px-4 py-2 text-sm">
              Cancel
            </button>
            <button
              onClick={onSave ? handleSubmit : () => console.error("❌ onSave prop is missing")}
              className="px-4 py-2 bg-blue-600 text-white rounded text-sm"
            >
              Add Session
            </button>
          </div>
      </div>
    </div>
  );
};

export default Session;
