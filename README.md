# EcoVision Monitor 🌊🤖

EcoVision Monitor is an advanced environmental monitoring system focused on river pollution detection. Using Artificial Intelligence (Google Gemini) and Computer Vision, the system analyzes real-time video feeds to identify solid waste, providing alerts and historical data to aid in environmental preservation.

## 🚀 Features

- **Real-Time Monitoring**: Live camera feed visualization with detection overlays.
- **Intelligent Waste Detection**: Uses AI models (Gemini) to identify bottles, plastics, and other debris, ignoring natural elements and reflections.
- **Instant Alerts**: Visual notifications when pollution is detected.
- **Detection History**: Detailed event log with timestamps and evidence images of pollution.
- **Interactive Dashboard**: Charts and statistics for analyzing pollution trends over time.

![Dashboard Screenshot Placeholder](images/feed.png)
![Dashboard Screenshot Placeholder](images/dashboard.png)

## 🛠️ Technologies Used

### Frontend (Client)

- **React**: Library for building user interfaces.
- **Vite**: Fast build tool.
- **Tailwind CSS**: Utility-first CSS framework for modern and responsive styling.
- **Recharts**: Data charting library.
- **Socket.io-client**: Real-time communication with the server.
- **Lucide React**: Modern icons.

### Backend (Server)

- **Node.js & Express**: Web server for API and static file management.
- **Socket.io**: Websockets for sending real-time detection events to the frontend.
- **Mongoose**: Data modeling for record storage.

### AI & Processing (Source)

- **Python**: Primary language for AI scripts.
- **Google Gemini API**: Language and vision model for image analysis and object detection.
- **OpenCV**: Computer vision library for image and video manipulation.
- **PIL (Pillow)**: Image manipulation.

## 📂 Project Structure

```
/
├── client/          # Frontend Application (React + Vite)
├── server/          # Backend Server (Node.js + Express)
├── src/             # Python Config & AI Detection Scripts
├── robo-trf1/       # [Additional/External Module - if applicable]
├── captures/        # Captured images for analysis
├── masks/           # Region of Interest (ROI) masks for image processing
└── record_ia/       # Detection records
```

## 🚦 How to Run the Project

### Prerequisites

- Node.js (v18+)
- Python (3.10+)
- Configured Google Gemini API Key.

### 1. Start the Server (Backend)

Navigate to the `server` folder:

```bash
cd server
npm install
npm run dev
```

The server will run at `http://localhost:3000`.

### 2. Start the Client (Frontend)

In a new terminal, navigate to the `client` folder:

```bash
cd client
npm install
npm run dev
```

The frontend will be accessible (usually at `http://localhost:5173`).

### 3. Run the Detection Module

Configure your environment variables (Gemini API Key) and execute the detection script in the `src` folder:

```bash
cd src
pip install -r requirements.txt
python pollution_detection.py
```

## ⚙️ Configuration

### AI Module (src)

Detection module settings are found in `src/config.yaml`. The main options are:

- **gemini_api_key**: Your Google Gemini API key.
- **url_pagina**: URL of the video stream used for frame capture.
- **points**: List of [x, y] coordinates defining the Region of Interest (ROI) in the image. Only what is inside this polygon will be analyzed.
- **time_sleep**: Time interval (in seconds) between each capture and analysis cycle.
- **gemini_model**: Version of the Gemini model to be used (e.g., `gemini-2.5-flash`).

#### 🛠️ Utility: Defining the ROI

To help define the `points` for the mask, you can use the `pointPicker` utility:

1. Capture a frame from your camera and save it as `test.png` inside the `pointPicker` folder.
2. Run the script:
   ```bash
   python pointPicker/pointPicker.py
   ```
3. Click on the corners of the river area in the window that opens.
4. The coordinates `[x, y]` will be printed in the terminal. Copy and paste them into your `src/config.yaml`.

### Backend (Server)

The Node.js server manages the connection to the MongoDB database.

- **Connection String**: Can be defined via the `MONGO_URI` environment variable.
- **Default Value**: If not defined, the system will try to connect to:
  `mongodb://admin:admin123@localhost:27017/pollution-detection?authSource=admin`

---

Developed by **Winicius Silveira**.
