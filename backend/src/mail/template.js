const HTML_TEMPLATE = (text, link) => {
  return `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Carbon Chat</title>
      <style>
        /* Reset de estilos para compatibilidad con clientes de email */
        body {
          margin: 0;
          padding: 0;
          -webkit-text-size-adjust: 100%;
          -ms-text-size-adjust: 100%;
          font-family: Arial, Helvetica, sans-serif;
          line-height: 1.4;
          background-color: #f8f9fa;
        }
        
        table {
          border-collapse: collapse;
          mso-table-lspace: 0pt;
          mso-table-rspace: 0pt;
        }
        
        img {
          border: 0;
          height: auto;
          line-height: 100%;
          outline: none;
          text-decoration: none;
          -ms-interpolation-mode: bicubic;
        }
        
        .container {
          width: 100%;
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
        }
        
        .header {
          background-color: #2e7d32;
          padding: 30px 20px;
          text-align: center;
        }
        
        .header-content {
          color: #ffffff;
          font-size: 28px;
          font-weight: bold;
          font-family: Arial, Helvetica, sans-serif;
        }
        
        .slogan {
          color: #c8e6c9;
          font-size: 14px;
          margin-top: 8px;
          font-family: Arial, Helvetica, sans-serif;
        }
        
        .content {
          padding: 40px 30px;
          background-color: #ffffff;
        }
        
        .message {
          color: #333333;
          font-size: 16px;
          line-height: 1.5;
          margin-bottom: 30px;
          font-family: Arial, Helvetica, sans-serif;
        }
        
        .button {
          display: block;
          width: 200px;
          margin: 0 auto;
          padding: 15px 0;
          background-color: #4caf50;
          color: #ffffff;
          text-decoration: none;
          text-align: center;
          font-size: 16px;
          font-weight: bold;
          border-radius: 4px;
          font-family: Arial, Helvetica, sans-serif;
        }
        
        .footer {
          background-color: #f1f8e9;
          padding: 25px 30px;
          text-align: center;
          border-top: 1px solid #e8f5e8;
        }
        
        .footer-text {
          color: #689f38;
          font-size: 12px;
          font-family: Arial, Helvetica, sans-serif;
          margin-bottom: 15px;
        }
        
        .stats {
          width: 100%;
          max-width: 300px;
          margin: 0 auto;
        }
        
        .stat {
          text-align: center;
          padding: 0 10px;
        }
        
        .stat-text {
          color: #4caf50;
          font-size: 11px;
          font-family: Arial, Helvetica, sans-serif;
          margin-top: 5px;
        }
        
        /* Media query para móviles */
        @media only screen and (max-width: 480px) {
          .container {
            width: 100% !important;
          }
          .content {
            padding: 30px 20px !important;
          }
          .header {
            padding: 25px 15px !important;
          }
          .header-content {
            font-size: 24px !important;
          }
          .button {
            width: 180px !important;
            padding: 12px 0 !important;
          }
        }
      </style>
    </head>
    <body>
      <center>
        <table border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="#f8f9fa">
          <tr>
            <td align="center" style="padding: 20px 0;">
              <table border="0" cellpadding="0" cellspacing="0" width="600" class="container">
                <!-- Header -->
                <tr>
                  <td class="header">
                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td align="center">
                          <div class="header-content">Carbon Chat</div>
                          <div class="slogan">conciencia digital</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td class="content">
                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td align="center">
                          <p class="message">${text}</p>
                          <a href="${link}">Da click aqui</a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td class="footer">
                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                      <tr>
                        <td align="center">
                          <table border="0" cellpadding="0" cellspacing="0" class="stats">
                            <tr>
                              <td class="stat">
                                <div class="stat-text">Impacto Ecológico</div>
                              </td>
                              <td class="stat">
                                <div class="stat-text">Conciencia Digital</div>
                              </td>
                              <td class="stat">
                                <div class="stat-text">Tecnología Verde</div>
                              </td>
                            </tr>
                          </table>
                          <p class="footer-text">Juntos por un futuro más sostenible</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </center>
    </body>
  </html>
  `;
}

export default HTML_TEMPLATE;