// A zona é pedida por nome: deslocamento fixo erraria se a regra de horário
// mudasse, e a zona da máquina erraria numa máquina mal configurada.
const ZONA = 'America/Sao_Paulo';

const formatador = new Intl.DateTimeFormat('pt-BR', {
  timeZone: ZONA,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  // h23 evita "24:00:00" à meia-noite, que alguns ambientes produzem com hour12: false.
  hourCycle: 'h23',
});

// Recebe data ISO 8601 em UTC e devolve `dd/mm/aaaa HH:mm:ss`.
export function formatarData(dataIso) {
  const partes = Object.fromEntries(
    formatador.formatToParts(new Date(dataIso)).map(({ type, value }) => [type, value]),
  );
  return `${partes.day}/${partes.month}/${partes.year} ${partes.hour}:${partes.minute}:${partes.second}`;
}
