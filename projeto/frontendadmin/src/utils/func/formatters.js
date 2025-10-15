export function formatarMoedaBR(valor) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(valor || 0);
}

export function formatarDataHoraBR(dataISO) {
  if (!dataISO) return "";

  const data = new Date(dataISO);

  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const ano = data.getFullYear();

  const horas = String(data.getHours()).padStart(2, "0");
  const minutos = String(data.getMinutes()).padStart(2, "0");

  return `${dia}/${mes}/${ano}  ${horas}:${minutos}`;
}


export function formatarStatusPagamento(status) {
  const map = {
    pending: { label: "Pendente", color: "text-yellow-600 bg-yellow-100" },
    paid: { label: "Pago", color: "text-green-700 bg-green-100" },
    failed: { label: "Cancelado", color: "text-red-600 bg-red-100" },
  };

  return map[status] || { label: status, color: "text-gray-600 bg-gray-100" };
}

export function formatDate (dateString)  {
    const options = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString("pt-BR", options);
  };