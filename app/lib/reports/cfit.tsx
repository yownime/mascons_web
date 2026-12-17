import React from 'react';
// @ts-ignore
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { evaluateCfitDetail } from '@/app/lib/norma/intelligenceHelper';

const styles = StyleSheet.create({
  page: { padding: 36, fontFamily: 'Helvetica', backgroundColor: '#ffffff' },
  header: { marginBottom: 18, borderBottom: 2, borderBottomColor: '#1d4ed8', paddingBottom: 10 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#0a1628' },
  subtitle: { fontSize: 10, color: '#475569', marginTop: 4 },
  summaryBox: {
    marginBottom: 14,
    padding: 10,
    borderRadius: 6,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  summaryTitle: { fontSize: 9, fontWeight: 'bold', color: '#1e3a8a', marginBottom: 3 },
  summaryText: { fontSize: 8.5, color: '#334155', lineHeight: 1.4 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1d4ed8',
    textTransform: 'uppercase',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#1e3a8a',
    paddingVertical: 6,
    paddingHorizontal: 6,
  },
  th: { fontSize: 8, fontWeight: 'bold', color: '#ffffff' },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingVertical: 6,
    paddingHorizontal: 6,
    backgroundColor: '#ffffff',
  },
  tableRowAlt: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingVertical: 6,
    paddingHorizontal: 6,
    backgroundColor: '#f8fafc',
  },
  tableTotalRow: {
    flexDirection: 'row',
    borderTopWidth: 1.5,
    borderTopColor: '#1d4ed8',
    backgroundColor: '#eff6ff',
    paddingVertical: 7,
    paddingHorizontal: 6,
  },
  colSubtest: { width: '28%', fontSize: 8, color: '#0f172a', fontWeight: 'bold', paddingRight: 4 },
  colScore: { width: '12%', fontSize: 8, color: '#1d4ed8', textAlign: 'center', fontWeight: 'bold' },
  colPct: { width: '10%', fontSize: 8, color: '#0f172a', textAlign: 'center', fontWeight: 'bold' },
  colDur: { width: '10%', fontSize: 8, color: '#475569', textAlign: 'center' },
  colDesc: { width: '40%', fontSize: 7.5, color: '#334155', lineHeight: 1.35 },
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 36,
    right: 36,
    textAlign: 'center',
    fontSize: 8,
    color: '#94a3b8',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 8,
  },
});

export const CFITReport = ({
  data,
  user,
  category = 'CFIT',
}: {
  data: any;
  user: any;
  category?: string;
}) => {
  const evaluation = evaluateCfitDetail(data, category.toUpperCase());

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Laporan Hasil Tes CFIT</Text>
          <Text style={styles.subtitle}>
            Peserta: {user?.fullName || '-'} · {evaluation.scaleLabel}
          </Text>
        </View>

        <View style={styles.summaryBox}>
          <Text style={styles.summaryTitle}>
            Ringkasan &amp; Interpretasi Hasil ({evaluation.tier.label})
          </Text>
          <Text style={styles.summaryText}>{evaluation.narrative}</Text>
        </View>

        <Text style={styles.sectionTitle}>Rincian Skor &amp; Penjelasan per Subtes</Text>

        <View style={styles.tableHeader}>
          <Text style={[styles.th, styles.colSubtest]}>Subtes</Text>
          <Text style={[styles.th, styles.colScore]}>Skor</Text>
          <Text style={[styles.th, styles.colPct]}>Akurasi</Text>
          <Text style={[styles.th, styles.colDur]}>Durasi</Text>
          <Text style={[styles.th, styles.colDesc]}>Penjelasan Kemampuan</Text>
        </View>

        {evaluation.subtests.map((sub, idx) => (
          <View key={sub.key} style={idx % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
            <Text style={styles.colSubtest}>
              {sub.shortName}
              {sub.isSuspicious ? ' [Flag Merah]' : ''}
            </Text>
            <Text style={styles.colScore}>
              {sub.correct}/{sub.max}
            </Text>
            <Text style={styles.colPct}>{sub.pct}%</Text>
            <Text style={styles.colDur}>
              {sub.durationSeconds !== undefined ? `${sub.durationSeconds}s` : '-'}
            </Text>
            <Text style={styles.colDesc}>{sub.explanation}</Text>
          </View>
        ))}

        <View style={styles.tableTotalRow}>
          <Text style={styles.colSubtest}>TOTAL SKOR MENTAH</Text>
          <Text style={styles.colScore}>
            {evaluation.totalCorrect}/{evaluation.maxTotal}
          </Text>
          <Text style={styles.colPct}>{evaluation.pct}%</Text>
          <Text style={styles.colDur}>-</Text>
          <Text style={styles.colDesc}>Taraf Capaian: {evaluation.tier.label}</Text>
        </View>

        <Text style={styles.footer}>
          Laporan ini dicetak secara otomatis oleh Sistem Mascons. Rahasia dan hanya untuk pihak yang berkepentingan.
        </Text>
      </Page>
    </Document>
  );
};
