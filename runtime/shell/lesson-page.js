/* global RepolearnShell, RepolearnSelfCheck, RepolearnEvidence, RepolearnInteractions */
document.addEventListener('DOMContentLoaded', function () {
  RepolearnShell.mountTools();
  var data = RepolearnShell.pageData();
  if (!data || data.kind !== 'lesson') return;
  RepolearnShell.wireCodePanel(data.refs);
  RepolearnShell.mountNotes(data.lessonId);
  RepolearnSelfCheck.mountAll(data.lessonId);
  RepolearnEvidence.mountAll(data.lessonId, data.answers);
  RepolearnInteractions.mountAll(data.lessonId, data.answers);
});
