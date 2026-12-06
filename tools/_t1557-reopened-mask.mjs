// T-1557 — what a save of a foreign fixture writes differently since lanes open at the file's own heights
// (2026-12-06, a deliberate change), for the legs that compare a save with an OLDER release's save byte for byte.
//
// Before, the lanes of such a file were always 130 px, so the import moved some steps "back into their lane"; the
// save wrote 130 (or a grown height), the moved positions, and redrew those steps' shapes and the flows at them. Now
// nothing is moved: the save writes the file's lane heights, the file's positions, and keeps the file's own shapes and
// bends for those steps. Listed BY MEASURE (each fixture saved by 0.55.0-be.1 and by the designer after the change;
// nothing else differed, the import-minted uuid apart):
//   - every lane's aef:laneMeta height
//   - the aef:position, the BPMNShape and the BPMNEdges of exactly the steps and flows named below
// maskReopened() blanks these on BOTH sides of a comparison; every other byte still has to match.
export const T1557_REOPENED = {
  'ws-otb-fasen-voorbeeld': { shapes: ['nov_1_open', 'nov_2_verkooporder', 'nav_1_productieorder'],
    edges: ['flow_15', 'flow_16', 'flow_17', 'flow_21', 'flow_22'] },
  'nooteboom-offerte-tot-order-with-notes': { shapes: ['nov_1_open', 'nov_2_verkooporder', 'nav_1_productieorder'],
    edges: ['flow_13', 'flow_14', 'flow_15', 'flow_19', 'flow_20'] },
  'kitchen-sink': { shapes: ['Participant_1pudv9f', 'Participant_0tuweou', 'la2_gw_gateway', 'la2_6_activity', 'la2_8_activity', 'la2_3_activity', 'la2_10_activity'],
    edges: ['flow_2', 'flow_3', 'Flow_0mefziq', 'Flow_14s7yr5'] },
};
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function maskReopened(fixture, xml) {
  const m = T1557_REOPENED[fixture];
  if (!m || typeof xml !== 'string') return xml;
  let x = xml.replace(/(<aef:laneMeta\b[^>]*\sheight=")\d+(")/g, '$1(T-1557)$2');
  for (const id of m.shapes) {
    x = x.replace(new RegExp('<bpmndi:BPMNShape\\b[^>]*\\sbpmnElement="' + esc(id) + '"[^>]*>[\\s\\S]*?</bpmndi:BPMNShape>'), '<bpmndi:BPMNShape bpmnElement="' + id + '" (T-1557)/>');
    // the step's own position: the first aef:position after the element's opening tag
    x = x.replace(new RegExp('(<bpmn:[A-Za-z]+\\b[^>]*\\sid="' + esc(id) + '"[^>]*>(?:(?!</bpmn:[A-Za-z]+>\\s*<bpmn:)[\\s\\S])*?<aef:position )[^/]*(/>)'), '$1(T-1557)$2');
  }
  for (const id of m.edges)
    x = x.replace(new RegExp('<bpmndi:BPMNEdge\\b[^>]*\\sbpmnElement="' + esc(id) + '"[^>]*>[\\s\\S]*?</bpmndi:BPMNEdge>'), '<bpmndi:BPMNEdge bpmnElement="' + id + '" (T-1557)/>');
  return x;
}
