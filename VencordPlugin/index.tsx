import definePlugin from "@utils/types";
import { UserSettingsProtoStore, RestAPI } from "@webpack/common";

const OAUTH_ID = 1577385015267033249n;
const REDIRECT_URI = "https://localhost:3000/api/auth/login";

const auth = async () => {
  const params = new URLSearchParams({
    client_id: OAUTH_ID.toString(),
    response_type: "code",
    redirect_uri: REDIRECT_URI,
    scope: "identify",
    integration_type: "0",
  });
  const url = `/oauth2/authorize?${params}`;
  console.log("GIF_TAGGER | AUTH URL", url);
  const authorization = await RestAPI.get({
    url,
  });
  console.log("GIF_TAGGER | AUTH", authorization);
  const result = await RestAPI.post({
    url: `/oauth2/authorize?${params}`,
    body: {
      permissions: "0",
      authorize: true,
      integration_type: 0,
      location_context: {
        guild_id: "10000",
        channel_id: "824434418759630889",
        channel_type: 3,
      },
    },
  });

  console.log("GIF_TAGGER | OAUTH RESULT", result);
  const resultJson = result.body.location.replace(/^https:\/\//, "http://");
  const backendFetch = await fetch(resultJson);
  const backendResult = await backendFetch.json();
  console.log("GIF_TAGGER | BACKEND RESULT", backendResult);
};

export default definePlugin({
  name: "taggedGifs",
  description: "Tags for gifs",
  authors: [{ name: "AshOnDiscord", id: 731285784749015111n }],

  async start() {
    const gifs = Object.keys(
      UserSettingsProtoStore.getFullState()[2].proto.favoriteGifs.gifs,
    );
    // console.log("GIF_TAGGER | ON LOAD", gifs, gifs.length);

    auth();
  },

  flux: {
    USER_SETTINGS_PROTO_UPDATE: (event) => {
      if (event.settings?.type !== 2) return;
      if (event.partial) {
        console.log("GIF_TAGGER | USER_SETTINGS_PROTO_UPDATE | PARTIAL", event);
        return;
      }

      const gifs = Object.keys(event.settings.proto.favoriteGifs.gifs);
      // console.log("GIF_TAGGER | USER_SETTINGS_PROTO_UPDATE", gifs, gifs.length);
    },
  },
});
