// Función helper para enviar mensajes por Z-API
export async function sendZapiMessage(
  connection: {
    zapi_instance_id: string;
    zapi_token: string;
    zapi_client_token: string;
  },
  phone: string,
  message: string
): Promise<boolean> {
  try {
    const response = await fetch(
      `https://api.z-api.io/instances/${connection.zapi_instance_id}/token/${connection.zapi_token}/send-text`,
      {
        method: "POST",
        headers: {
          "Client-Token": connection.zapi_client_token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone: phone,
          message: message,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Z-API send error:", errorText);
      return false;
    }

    console.log("[Z-API] Message sent successfully");
    return true;
  } catch (error) {
    console.error("Error sending Z-API message:", error);
    return false;
  }
}
