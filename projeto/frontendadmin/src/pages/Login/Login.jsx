/* eslint-disable no-unused-vars */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { postDados } from "../../../../frontend/src/utils/service/http";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate();

   const handleLogin = async (e) => {
          e.preventDefault();
          setError('');
          setLoading(true);
  
          try {
              const response = await postDados('/auth/login/admin', {
                  email: email,
                  password: password
              });
                
              if(response.success !== true) { 
                 setError(response.data.message || "Erro ao fazer login. Verifique os dados."
                );
                return;
              }
  
              const token = response.token;
  
              const userId = response.user.id;
              const userEmail = response.user.email;
              const userRole = response.user.role;
              const photographerId = response.user.photographerId;
  
              localStorage.setItem("token", token);
              localStorage.setItem("userEmail", userEmail);
              localStorage.setItem("userId", userId); 
              localStorage.setItem("userRole", userRole); 
              localStorage.setItem("photographerId", photographerId); 
  
  
              navigate("/admin");
  
             
               
          } catch (err) {
              console.log('Erro ao fazer login:', err);
              
              if (err.response && err.response.data) {
                  setError(err.response?.data?.message || "Erro ao fazer login.");
              } 
          } finally {
              setLoading(false);
          }
      };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold text-gray-800 mb-2">Login</h1>
          <p className="text-gray-600">
            Insira os dados que você usou no processo de cadastro.
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleLogin}>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Digite seu email"
              id="email"
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Senha
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite sua senha"
              id="password"
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <div className="text-right mt-2">
              <a
                href="/recuperar-senha"
                className="text-sm text-blue-600 hover:underline"
              >
                Esqueceu a senha?
              </a>
            </div>
          </div>
          {error && (
              <div className="text-red-500 text-sm mt-4">
                  {error}
              </div>
          )}
          <button
            type="submit"
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition duration-300 cursor-pointer"
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
