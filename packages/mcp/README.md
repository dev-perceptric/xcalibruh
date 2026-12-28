# @xcalibruh/mcp

Xcalibruh's MCP server for apps that start a command (stdio). It forwards to the hosted server, so you get the same tools as https://app.xcalibruh.com/api/mcp.

```json
{
  "mcpServers": {
    "xcalibruh": { "command": "npx", "args": ["-y", "@xcalibruh/mcp"], "env": { "XCALIBRUH_API_KEY": "xcb_..." } }
  }
}
```

Apps that take a link (Claude, ChatGPT, Cursor) can connect to https://app.xcalibruh.com/api/mcp directly instead.
