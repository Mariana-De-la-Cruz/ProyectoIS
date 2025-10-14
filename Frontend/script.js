    function showDashboard() {
      document.getElementById("loginScreen").classList.add("d-none");
      document.getElementById("dashboard").classList.remove("d-none");
    }
    function showSection(section) {
      const sections = ["inicio", "embarques", "recibos", "cuenta", "catalogo", "usuarios"];
      sections.forEach(id => document.getElementById(id).classList.add("d-none"));
      document.getElementById(section).classList.remove("d-none");
    }
    function logout() {
      document.getElementById("dashboard").classList.add("d-none");
      document.getElementById("loginScreen").classList.remove("d-none");
    }