import { useState } from 'react'
import '../styles/VideoUploader.css'

type UploadStatus = 'idle' | 'uploading' | 'processing' | 'success' | 'error'

interface UploadResponse {
  task_id: string
  status: string
}

export default function VideoUploader() {
  const [videoUrl, setVideoUrl] = useState('')
  const [status, setStatus] = useState<UploadStatus>('idle')
  const [progress, setProgress] = useState(0)
  const [taskId, setTaskId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

  const uploadFile = async (file: File) => {
    try {
      setStatus('uploading')
      setError(null)
      setProgress(0)

      const formData = new FormData()
      formData.append('video', file)

      const xhr = new XMLHttpRequest()

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          setProgress(Math.round((e.loaded / e.total) * 100))
        }
      })

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response: UploadResponse = JSON.parse(xhr.responseText)
          setTaskId(response.task_id)
          setStatus('processing')
          setProgress(100)

          setTimeout(() => {
            setStatus('success')
          }, 1000)
        } else {
          setError('Ошибка загрузки файла')
          setStatus('error')
        }
      })

      xhr.addEventListener('error', () => {
        setError('Ошибка сети')
        setStatus('error')
      })

      xhr.open('POST', `${API_BASE}/upload`)
      xhr.send(formData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Неизвестная ошибка')
      setStatus('error')
    }
  }

  const uploadFromUrl = async (url: string) => {
    try {
      setStatus('uploading')
      setError(null)
      setProgress(50)

      const response = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })

      if (!response.ok) {
        throw new Error('Ошибка загрузки видео')
      }

      const data: UploadResponse = await response.json()
      setTaskId(data.task_id)
      setStatus('processing')
      setProgress(100)

      setTimeout(() => {
        setStatus('success')
      }, 1000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Неизвестная ошибка')
      setStatus('error')
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      const file = files[0]
      if (file.type.startsWith('video/')) {
        uploadFile(file)
      } else {
        setError('Пожалуйста, загрузите видеофайл')
      }
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files
    if (files && files.length > 0) {
      uploadFile(files[0])
    }
  }

  const handleUrlSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (videoUrl.trim()) {
      uploadFromUrl(videoUrl)
    }
  }

  const resetForm = () => {
    setVideoUrl('')
    setStatus('idle')
    setProgress(0)
    setTaskId(null)
    setError(null)
  }

  if (status === 'success' && taskId) {
    return (
      <div className="uploader-wrapper">
        <div className="success-screen">
          <div className="success-icon">✓</div>
          <h2>Транскрипция готова!</h2>
          <p>ID задачи: <code>{taskId}</code></p>
          <button onClick={resetForm} className="btn btn-primary">
            Загрузить ещё видео
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="uploader-wrapper">
      <div className="uploader-header">
        <h1>Тест один <span className="highlight">кликом</span></h1>
        <p className="header-subtitle">
          Создайте тест персонально сгенерированным ИИ
          <br />
          <span className="orange-text">по ссылкам к лекциям или файлам</span>
        </p>
      </div>

      <div className="uploader-content">
        {/* URL Input */}
        <form onSubmit={handleUrlSubmit} className="url-form">
          <div className="url-input-wrapper">
            <span className="youtube-icon">▶️</span>
            <input
              type="text"
              placeholder="Вставьте ссылку на лекцию..."
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              disabled={status === 'uploading' || status === 'processing'}
              className="url-input"
            />
            <button
              type="submit"
              disabled={!videoUrl.trim() || status !== 'idle'}
              className="btn-send"
              title="Отправить"
            >
              ↑
            </button>
          </div>
        </form>

        {/* Drag & Drop */}
        <div
          className={`drop-zone ${isDragging ? 'dragging' : ''} ${
            status !== 'idle' ? 'disabled' : ''
          }`}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <div className="drop-content">
            <div className="drop-icon">📁</div>
            <p className="drop-text">Нажмите чтобы загрузить свой PDF файл</p>
          </div>
          <label className="file-input-label">
            <input
              type="file"
              accept="video/*,.pdf"
              onChange={handleFileInput}
              disabled={status !== 'idle'}
              hidden
            />
          </label>
        </div>

        {/* Status & Progress */}
        {status !== 'idle' && (
          <div className="status-section">
            <div className="progress-container">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="progress-text">
                {status === 'uploading' && `Загрузка... ${progress}%`}
                {status === 'processing' && 'Обработка видео...'}
                {status === 'error' && 'Ошибка'}
              </p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            <div>
              <p className="error-title">Ошибка</p>
              <p className="error-text">{error}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}