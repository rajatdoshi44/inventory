from fastapi import APIRouter, HTTPException, Request, Response
import httpx

from services.gateway.constant import SERVICES

router = APIRouter()

@router.api_route("/{service}/{path:path}",methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def gateway(service: str, path: str, request: Request):
    if service not in SERVICES:
        raise HTTPException(status_code=404, detail="Service not found")
    # # Construct the target URL based on the service and path
    target_url = f"{SERVICES.get(service, '')}{path}"

    async with httpx.AsyncClient() as client:
        body = await request.body()
        headers = {k: v for k, v in request.headers.items() if k.lower() != "host"}

        proxy_resp = await client.request(
            method=request.method,
            url=target_url,
            headers=headers,
            params=request.query_params,
            content=body,
        )

        return Response(
        content=proxy_resp.content,
        status_code=proxy_resp.status_code,
        headers=dict(proxy_resp.headers),
    )
    print(f"Forwarding request to: {target_url}")