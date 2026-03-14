// PDF 업로드 → 텍스트 추출 → 참고자료 등록
import { useState, useRef } from 'react';
import { db } from '../../data/database';
import './PdfImport.css';

const REF_TYPES = [
    { id: 'patent',   label: '특허',        icon: '📋' },
    { id: 'report',   label: '보고서',      icon: '📄' },
    { id: 'roadmap',  label: '기술로드맵',  icon: '🗺️' },
    { id: 'paper',    label: '논문',        icon: '🔬' },
    { id: 'etc',      label: '기타',        icon: '📎' },
];

async function extractTextFromPdf(file) {
    // pdfjs-dist를 동적 import (초기 번들 크기 절약)
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url
    ).toString();

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map(item => item.str).join(' ');
        fullText += `[${i}페이지]\n${pageText}\n\n`;
    }
    return { text: fullText.trim(), numPages: pdf.numPages };
}

export default function PdfImport({ projectId, targetType, targetId, onDone }) {
    const fileRef = useRef(null);
    const [step, setStep] = useState('idle'); // idle | extracting | preview | saving
    const [extracted, setExtracted] = useState(null); // { text, numPages, fileName }
    const [form, setForm] = useState({ type: 'report', title: '', memo: '' });
    const [error, setError] = useState('');

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.type !== 'application/pdf') {
            setError('PDF 파일만 지원합니다.');
            return;
        }
        setError('');
        setStep('extracting');
        try {
            const result = await extractTextFromPdf(file);
            setExtracted({ ...result, fileName: file.name });
            setForm(prev => ({
                ...prev,
                title: file.name.replace(/\.pdf$/i, ''),
                memo: result.text.slice(0, 500), // 첫 500자 미리보기
            }));
            setStep('preview');
        } catch (err) {
            console.error(err);
            setError('PDF 텍스트 추출에 실패했습니다. 스캔본(이미지) PDF는 지원하지 않습니다.');
            setStep('idle');
        }
    };

    const handleSave = async () => {
        if (!form.title.trim()) return;
        setStep('saving');
        await db.references.add({
            projectId,
            targetType,
            targetId,
            type: form.type,
            title: form.title,
            url: '',
            memo: form.memo,
            extractedText: extracted?.text || '',
            fileName: extracted?.fileName || '',
            createdAt: new Date().toISOString(),
        });
        setStep('idle');
        setExtracted(null);
        setForm({ type: 'report', title: '', memo: '' });
        if (fileRef.current) fileRef.current.value = '';
        if (onDone) onDone();
    };

    const handleCancel = () => {
        setStep('idle');
        setExtracted(null);
        setError('');
        if (fileRef.current) fileRef.current.value = '';
    };

    if (!projectId || targetId == null) return null;

    return (
        <div className="pdf-import">
            {step === 'idle' && (
                <label className="pdf-upload-btn">
                    <input
                        ref={fileRef}
                        type="file"
                        accept="application/pdf"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                    />
                    📄 PDF에서 가져오기
                </label>
            )}

            {step === 'extracting' && (
                <div className="pdf-loading">
                    <span className="pdf-spinner">⏳</span> PDF 텍스트 추출 중...
                </div>
            )}

            {step === 'saving' && (
                <div className="pdf-loading">
                    <span className="pdf-spinner">💾</span> 저장 중...
                </div>
            )}

            {error && <p className="pdf-error">{error}</p>}

            {step === 'preview' && extracted && (
                <div className="pdf-preview glass-card">
                    <div className="pdf-preview-header">
                        <span>📄 {extracted.fileName}</span>
                        <span className="pdf-pages">{extracted.numPages}페이지</span>
                    </div>

                    {/* 유형 선택 */}
                    <div className="ref-type-group">
                        {REF_TYPES.map(t => (
                            <label key={t.id} className={`ref-type-btn ${form.type === t.id ? 'active' : ''}`}>
                                <input
                                    type="radio"
                                    name="pdfType"
                                    value={t.id}
                                    checked={form.type === t.id}
                                    onChange={() => setForm(prev => ({ ...prev, type: t.id }))}
                                />
                                {t.icon} {t.label}
                            </label>
                        ))}
                    </div>

                    <div className="form-group">
                        <label className="label">제목 *</label>
                        <input
                            type="text"
                            className="input"
                            value={form.title}
                            onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="label">메모 / 핵심 내용 (추출 텍스트 앞부분 자동 입력)</label>
                        <textarea
                            className="textarea"
                            rows={4}
                            value={form.memo}
                            onChange={e => setForm(prev => ({ ...prev, memo: e.target.value }))}
                            placeholder="핵심 내용 요약 또는 참고 포인트 메모"
                        />
                    </div>

                    <details className="pdf-fulltext">
                        <summary>추출된 전체 텍스트 보기 ({extracted.text.length.toLocaleString()}자)</summary>
                        <pre className="pdf-text-preview">{extracted.text.slice(0, 3000)}{extracted.text.length > 3000 ? '\n...(이하 생략)' : ''}</pre>
                    </details>

                    <div className="form-actions">
                        <button className="btn btn-secondary btn-sm" onClick={handleCancel}>취소</button>
                        <button className="btn btn-primary btn-sm" onClick={handleSave}>참고자료로 저장</button>
                    </div>
                </div>
            )}
        </div>
    );
}
