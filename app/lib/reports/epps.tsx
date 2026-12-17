import React from 'react';
// @ts-ignore
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import {
  evaluateEppsProfile,
  extractEppsConsistencyScore,
  extractEppsRawScores,
} from '@/app/lib/norma/eppsNorma';

const styles = StyleSheet.create({
  page: { padding: 28, fontFamily: 'Helvetica', backgroundColor: '#ffffff' },
  header: {
    marginBottom: 14,
    borderBottom: 2,
    borderBottomColor: '#1d4ed8',
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  title: { fontSize: 16, fontWeight: 'bold', color: '#0a1628' },
  subtitle: { fontSize: 9, color: '#475569', marginTop: 3 },
  badgeValid: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#065f46',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  badgeInvalid: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#9f1239',
    backgroundColor: '#ffe4e6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  summaryBox: {
    marginBottom: 12,
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#fff1f2',
    borderWidth: 1,
    borderColor: '#fecdd3',
  },
  summaryTitle: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#9f1239',
    marginBottom: 3,
    textTransform: 'uppercase',
  },
  summaryText: { fontSize: 8, color: '#334155', lineHeight: 1.4 },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#1e3a8a',
    paddingVertical: 5,
    paddingHorizontal: 4,
  },
  th: { fontSize: 7, fontWeight: 'bold', color: '#ffffff' },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingVertical: 4,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  tableRowPrimary: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#fecdd3',
    backgroundColor: '#fff5f5',
    paddingVertical: 4,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  tableRowConsistency: {
    flexDirection: 'row',
    borderTopWidth: 1.5,
    borderTopColor: '#94a3b8',
    backgroundColor: '#f8fafc',
    paddingVertical: 5,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  colNo: { width: '5%', fontSize: 7, textAlign: 'center', color: '#475569' },
  colDim: { width: '25%', fontSize: 7, color: '#0f172a', fontWeight: 'bold', paddingRight: 4 },
  colRaw: { width: '8%', fontSize: 7, textAlign: 'center', color: '#0f172a', fontWeight: 'bold' },
  colNorma: { width: '8%', fontSize: 7, textAlign: 'center', color: '#1d4ed8', fontWeight: 'bold' },
  colKriteria: { width: '16%', fontSize: 7, textAlign: 'center', color: '#0f172a', fontWeight: 'bold' },
  colDesc: { width: '38%', fontSize: 6.8, color: '#334155', lineHeight: 1.3 },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 28,
    right: 28,
    textAlign: 'center',
    fontSize: 7,
    color: '#94a3b8',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 6,
  },
});

export const EPPSReport = ({ data, user }: { data: any; user: any }) => {
  const rawScores = extractEppsRawScores(data);
  const consistencyScore = extractEppsConsistencyScore(data);
  const evaluation = evaluateEppsProfile(rawScores, consistencyScore);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Laporan Hasil Tes Kepribadian EPPS</Text>
            <Text style={styles.subtitle}>
              Peserta: {user?.fullName || '-'} · Edwards Personal Preference Schedule (16 Aspek)
            </Text>
          </View>
          <Text style={evaluation.consistency.isValid ? styles.badgeValid : styles.badgeInvalid}>
            Konsistensi: {evaluation.consistency.score}/15 ({evaluation.consistency.kriteriaCode})
          </Text>
        </View>

        <View style={styles.summaryBox}>
          <Text style={styles.summaryTitle}>
            Interpretasi Utama — Patokan 6 Dimensi Merah (ACH, ORD, AFF, NUR, CHG, END · Ambang ≥ 75/CT)
          </Text>
          <Text style={styles.summaryText}>{evaluation.primaryNarrative}</Text>
        </View>

        <View style={styles.tableHeader}>
          <Text style={[styles.th, styles.colNo]}>No</Text>
          <Text style={[styles.th, styles.colDim]}>Dimensi / Aspek</Text>
          <Text style={[styles.th, styles.colRaw]}>Skor</Text>
          <Text style={[styles.th, styles.colNorma]}>Norma</Text>
          <Text style={[styles.th, styles.colKriteria]}>Kriteria Hasil</Text>
          <Text style={[styles.th, styles.colDesc]}>Penjelasan &amp; Interpretasi</Text>
        </View>

        {evaluation.dimensions.map((dim) => (
          <View key={dim.code} style={dim.isPrimary ? styles.tableRowPrimary : styles.tableRow}>
            <Text style={styles.colNo}>{dim.index}</Text>
            <Text style={styles.colDim}>
              {dim.code} - {dim.name}
              {dim.isPrimary ? ' [Patokan]' : ''}
            </Text>
            <Text style={styles.colRaw}>{dim.rawScore}/28</Text>
            <Text style={styles.colNorma}>{dim.normaScore}</Text>
            <Text style={styles.colKriteria}>
              {dim.kriteriaCode} ({dim.kriteriaLabel})
            </Text>
            <Text style={styles.colDesc}>{dim.explanation}</Text>
          </View>
        ))}

        <View style={styles.tableRowConsistency}>
          <Text style={styles.colNo}>16</Text>
          <Text style={styles.colDim}>CON - Konsistensi Jawaban</Text>
          <Text style={styles.colRaw}>{evaluation.consistency.score}/15</Text>
          <Text style={styles.colNorma}>{evaluation.consistency.percentage}%</Text>
          <Text style={styles.colKriteria}>{evaluation.consistency.kriteriaCode}</Text>
          <Text style={styles.colDesc}>{evaluation.consistency.explanation}</Text>
        </View>

        <Text style={styles.footer}>
          Laporan ini dicetak secara otomatis oleh Sistem Mascons sesuai Norma EPPS. Rahasia &amp; hanya untuk pihak berwenang.
        </Text>
      </Page>
    </Document>
  );
};
