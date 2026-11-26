// ╔══════════════════════════════════════════════╗
// ║                  𝙑𝙀𝙀𝙍                              ║
// ║                                                            ║
// ╚══════════════════════════════════════════════╝

import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason,
    delay,
    fetchLatestBaileysVersion,
    Browsers,
    downloadMediaMessage
} from '@whiskeysockets/baileys';
import { Boom }          from '@hapi/boom';
import pino              from 'pino';
import fs                from 'fs';
import readline          from 'readline';
import { EdgeTTS }       from '@andresaya/edge-tts';
import { spawnSync }     from 'child_process';
import ffmpegPath        from 'ffmpeg-static';
import { createCanvas, loadImage } from 'canvas';
import { parse as twParse }        from 'twemoji-parser';

// ─────────────────────────────────────────────
//  STORAGE PATHS
// ─────────────────────────────────────────────
const PATH_AUTH    = (id) => `./sessions/${id}`;
const PATH_USERS   = './store/users.json';
const PATH_NETWORK = './store/network.json';
const PATH_TIMING  = './store/timing.json';
const PATH_PREFIX  = './store/prefix.json';
const PATH_SAVED   = './store/saved.json';
const PATH_BANNER      = './store/banner.jpg';
const PATH_BANNER_VID  = './store/banner.mp4';
const PATH_BIO         = './store/bio.txt';

// ── AUTO-INSTALL COOKIES ─────────────────────
try {
    fs.mkdirSync('./store', {recursive:true});
    if(!fs.existsSync('./store/cookies.txt')){
        const b64 = "IyBOZXRzY2FwZSBIVFRQIENvb2tpZSBGaWxlCiMgaHR0cHM6Ly9jdXJsLmhheHguc2UvcmZjL2Nvb2tpZV9zcGVjLmh0bWwKIyBUaGlzIGlzIGEgZ2VuZXJhdGVkIGZpbGUhIERvIG5vdCBlZGl0LgoKLnlvdXR1YmUuY29tCVRSVUUJLwlUUlVFCTE3OTE0OTgzNDEJX19TZWN1cmUtQlVDS0VUCUNLSUQKLnlvdXR1YmUuY29tCVRSVUUJLwlUUlVFCTE3NzU5NDgxNDEJR1BTCTEKLnlvdXR1YmUuY29tCVRSVUUJLwlUUlVFCTE3OTE0OTkwMjEJVklTSVRPUl9JTkZPMV9MSVZFCXpxUWxlYVZnNlJZCi55b3V0dWJlLmNvbQlUUlVFCS8JVFJVRQkxNzkxNDk5MDIxCVZJU0lUT1JfUFJJVkFDWV9NRVRBREFUQQlDZ0pWVXhJRUdnQWdQZyUzRCUzRAoueW91dHViZS5jb20JVFJVRQkvCVRSVUUJMTgxMDUwNjM0MglfX1NlY3VyZS0zUEFQSVNJRAlSd1J4MVAweFdPaThTS1dJL0FJOHVoZWxDTmpKQl9TTW9ICi55b3V0dWJlLmNvbQlUUlVFCS8JVFJVRQkxODEwNTA2MzQyCV9fU2VjdXJlLTNQU0lECWcuYTAwMDh3aWo2STFBeTFGMThpRWFlejZFUEEyMFlBQmpGenFUaEJfMnA0RGRVYVNrNVBxdFNleEowTFlqU2c0UUV1MVNQd1R3MlFBQ2dZS0FiNFNBUkVTRlFIR1gyTWlNZThZdUpvT28zTnJkX29lNnU3djV4b1ZBVUY4eUtwUG9DMUZSTWNqWlZQR0pWQ0FGbTcxMDA3NgoueW91dHViZS5jb20JVFJVRQkvCVRSVUUJMTgxMDUwNjM0MglMT0dJTl9JTkZPCUFGbW1GMnN3UlFJZ1NQcFphZFFsODIxX3VjM3NqdDhlbUdTVHRTaTZQVjEzanl4QklabjhQNmdDSVFEVTBiZUNEcXV1N1FYWm5nVWtTY215Sm54MFJ5WDdPcW5fckpSU244ZVo4UTpRVVEzTWpObWVDMXJNVUYzTkdjM2RsTlFSbUpXTWxFMVpIQnVSMFJmVDB0aVpuWlpOSG8xTjB0dFRtbFJiV0pYV25CRGFYSjRlalZqUTBkVVpIb3dRbDh5UzA1RFdGcEZRbXBxY0VoRU0xaHhOMHQ0UmxZM1oyRmFiM0o0ZDBSU2JrRmFjazF0UVZSWVpqSnFiRlIzU2tka1lXUXpOQzFvVDNkYU0wWlFZbXc0WDFWRVZIQm9OV1ZHTUdJMVpGRmpVVTFuTmtGSGQxUkZjRmR2WDJOTFl6ZEIKLnlvdXR1YmUuY29tCVRSVUUJLwlUUlVFCTE4MTA1MDcwMzEJUFJFRglmNj00MDAwMDAwMCZ0ej1VVEMKLnlvdXR1YmUuY29tCVRSVUUJLwlUUlVFCTAJWVNDCUotYWlwYUV1VGFjCi55b3V0dWJlLmNvbQlUUlVFCS8JVFJVRQkxODA3NDgzMDI3CV9fU2VjdXJlLTFQU0lEVFMJc2lkdHMtQ2pVQldob3RDZXRLbnB5b3VXNy1xUW0xY25rRVoyZElUdnQyVy1DSWM1MGIycllYSmh3MmNfcnhzU0lWVDQ2S3ZhMlVXQ1U3N1JBQQoueW91dHViZS5jb20JVFJVRQkvCVRSVUUJMTgwNzQ4MzAyNwlfX1NlY3VyZS0zUFNJRFRTCXNpZHRzLUNqVUJXaG90Q2V0S25weW91VzctcVFtMWNua0VaMmRJVHZ0MlctQ0ljNTBiMnJZWEpodzJjX3J4c1NJVlQ0Nkt2YTJVV0NVNzdSQUEKLnlvdXR1YmUuY29tCVRSVUUJLwlUUlVFCTE3NzU5NDc3MTcJQ09OU0lTVEVOQ1kJQUg1SzlyWnBYcDlOUEVMVjE1WHFzam9haEFQYW1HZGxVYWZSYUNtdXgtNjNzYXc3ZWRmalVJcnRhRURvZ1JUcTRJam5Wbi0ySGpWYl9MbmtNRFJyMElEUC05REZjV0xmRFJibTZfbXZtX3RScFZhYzhBTDZkbU9CeDVCN1p6WDR0TjV4c0hTb2ZQY1N1bUExbjB6TmN3WWcKLnlvdXR1YmUuY29tCVRSVUUJLwlUUlVFCTE4MDc0ODMxMTgJX19TZWN1cmUtM1BTSURDQwlBS0V5WHpVQlN1UUtZNF9mbzZXcHhNZm9FZXZ4cU01SXp5MzBrNmROYlR6N1BEc0N6ZkJVNjlHZzI3b2ctNWtqbjNza2s4c2EKLnlvdXR1YmUuY29tCVRSVUUJLwlUUlVFCTE3OTE0OTgzNDEJX19TZWN1cmUtUk9MTE9VVF9UT0tFTglDTEhjdC0zRnRicmNRaEN6MWJiVzYtYVRBeGpIa3NmVzYtYVRBdyUzRCUzRAoKd3d3LnBpbnRlcmVzdC5jb20JRkFMU0UJLwlUUlVFCTE4MDc0Nzg0MjAJY3NyZnRva2VuCWRkNWVjNDE2ZWU4ODg0MTI5YjRjMmU0NDlkOTMzNmFlCnd3dy5waW50ZXJlc3QuY29tCUZBTFNFCS8JRkFMU0UJMTc3NjAyODgyMAlfcm91dGluZ19pZAkiYmYwZTMxZGEtZTk2ZC00MzkzLWE3ZjMtNjEyNzAwMzY4OGMwIgoucGludGVyZXN0LmNvbQlUUlVFCS8JVFJVRQkxODA3MDQ2NDc1CV9hdXRoCTEKLnBpbnRlcmVzdC5jb20JVFJVRQkvCVRSVUUJMTgwNzA0NjQ3NQlfcGludGVyZXN0X3Nlc3MJVFdjOVBTWnVSVUZQVld3dldWSjJaMGc1YkdzclVrRlhNWFl6TnpWUVpHcHpVbmsyUVhaMWEwOHpZM1ZOV0ZaT01IQkNSSEZPVW1sVlp6UlJPV1ZCTVhaMWRrVnpNRmx6ZW5wQloxb3pZblp0TjJ4V1FsSlJXV3BLUXl0NGFESjRlR3BaYjJKSlZYWnlNRTlMTWpWS1pteG5jR3RWTm1GVWVtaEVjbGRwUjFZMlduRkNTREp3ZUcxNmNqYzBiSEV3TUVVdk1GSXplVkJGZEdkUlJFdHhRamN3UTBoQ1ZEYzRiamR4TXpGMk1XbEphSE16U25WbE5IZ3ZhSFpDVGpFNFlWcGxZMnRtYkdocGRuaEhXV2xDUm1selVDdExTblkyY1V3eldVVktSMHhEVjJKTlZtTlJiRGs1Tmxnck1qYzVZbUZFTlM5S1pHMXJUM2x1Ym1oMWMydEJNbWw2TVVaVFZIRnBTbU5PTlhodllXUTFjekZJVWpOc2FHOU1hMUpOUTIxTWVEQkNha3hFZEhSbVYyaDFSM2dyTm5wbFZXVkZXV2RRTUhvM01UVldjRmgxVkhsSWIzbHZSV0kzYnpKR1FsZHNTMEpST0Rkck5FaFdRa05tZUhkM1dqQjFWeTh3VFd0dE1UQm1SMHBGZWtKYWJrRk1LemhxTmtocWNXTnRkWEJzV0V4YVkwVjJNMjVpTW5GS1JYVjNURlI1TkVkVGNqUTBVMGRpV0ZsYU4ycGhiVTVUTlZKdGIyY3ZkMlJRYjNNemFrNHhVMVp1VDBKM2EybFpTVEJHT0M5b00yeGlTM2hSYW1sc2RUaFVaalUwVEM4dk5tbEpjRWRWZVVKbVpUVkxha2w2V1VSamNHOTVSMFZ5U1VwaU1IQkNlRTAwUjFkRU1UZHBaRWRSY214SlJrSlplVE5NWjAxWVkxQkZVVWhDT1c5RGMxaHpaRU5LVVhrM1pIWldlVzV3ZUdKQ2FFbDBlalZSZDIwd05IVlpWVkpRU21SdmRrNUthVlZCZVdWeGJsUlJOM0paVmpJeVoycE1Oa3hyY0RSeVkydHRWbVZHV0Vzd1R6WlhNamhaWW5kUFdYbzJaV2hTYmxCbmVqY3hVRzFKWnpkaFpFZDNiamcwYWt4dlF6QmtaRVF6TTJaU1dFNXVaM1pRU2xVM09IZFhkMDAzWmxSV01VSkZRMHA2Y1cxalNIQlJPVmszZUZObGN6aFhaVmhZYVVKQlZXMXFOREJxWkVwNFUwTmhkMWcxVkVKSmJsZFVSVEJrWms0MmQyTjFTSFJVVUVWV1MyaE9iM2hZZUhKS05YUjJjMkpQYnprMVdsY3JiR3htWVU5dE1XSkxVRzlSTDJKa2RIbEJPV0pSWm5KVGRIbFNWRzFJSzNONVdsRmlURE5pTkVsWk4wNUZURmdyWVhKMk1USjZRVFZIWkhaUGNXOXlSbHBFYVc5SVdrdEphamd4VkVaVFUxVmpRalpxVVdGWmVqUXZhbWhEU21wT1VsRlJOaTlVSzNrMlJWaFJhbGd3VVVOUmVFaG9TemhaZFUxTGNFRlhRbGhEUnpaQ1kzcHFNWEU0UXpKVGRVbFJjbTlQU25KU1NYbFJXVmh5ZGsxSE4zRjRaelZXVjJWRWF6VTVRVUpCZVRaQ1NIcExaR1p4VlRoQlRHWjBORmRwYmpOMGIybGhRMFF3TkZWNk5qazFVblZ3WldWMk9YQjBibWg2VWxsWFVFVXhMMVptVVRSd2VYQjRTMlJJZUV4aVdtWXhTM0F4YUZoWWNXUjVaWEJHU1ZGMlVVaG1lU3RHVEU5T1JVTm5kSEZZZDFrMFdXOXdRMXBRYXl0bmNVUm1iWE4wVFVKamRUSTJSbXBsTW5aWk4wdExUa2R1YnpkWFpEaEtlVzlaYUhONEwxTmtjR3RrU2tWa2RIcDJkMXBhVVRsNU1IRXdXRFJOYlhaT09FMXZTV3AxVW01WFFrMTZURkJhV1M5cWFHNVNlV012YWtwME5ucFBkakpOTDJNMlNpOUtTRXA1ZVVWMmRGRTBWME5QZUdwR1RtaExVWGc1YkZWaU55dHpPR0ZyT1RabWRVYzVRM1JuUjB0SllXb3hiVGd2TkVGSWQwTk1Za3RGWVhaQlNFMU1TVFpMZVdwcWNGcGxTR3hwTkhsdVRXOUZhRE16U1hWUmVsVlVhakF4Y1RaNVNuVktNWFl2Tms1VUswUk9TRUpJTTJsVFF6Y3pha0ZGVkVaUFVuaHRVV1IyWmtWcEszY3habnBKWWxkbmEzQkJWWE51WWtnNVdqRmpNMWxGU0hKMWJtNUNZVGh1TTNCUFQxaGlTR2hhT1RVeE1WbEpja05WU1Rsc01VUlRablZqUWtsVWNFOUtWVTltTDNGU1dXUkRiSE1tT1ROQ05scFdOMFp5TWpScU1IWmpUamxUYmpKTVdYRTVjMEpGUFE9PQoucGludGVyZXN0LmNvbQlUUlVFCS8JVFJVRQkxODA3MDQ2NDc1CV9fU2VjdXJlL-zfYAIbTaUUYvNDhFRnJ2TTNnZ1luWXZEMGhrUkVKcG1rYVpNM2d5V2pSV2QzRms5bWR2YmpCbkF6SkswTlBMSFhXWEx5ZDJ3MU1IQkJRVU5ZTlZKclQyOXVUMUpxV1hkS2NFZHdTWFZUVFRkTlpsTXlVV3hYT1hKelZGSXhUWGw2TjBjNE0yRnJjbFJoTUVrdk0wb3dUV1o2UXpObU9XNVRTMUZ2ZGtaNU4wUmhhVkpoUzNWNFdHZzVaRlZ2TlV4NGNpOHdUM05DU0d0TFZVeHZaVUpsYTFOb09EVnRSMkoxTDJaUFJGbE9WMXBuU1ZKTVZVZEtiMnBDVURaRFEwTkhUWGwxYzFwaldFYzJkM1V3ZUhwaFVYUmtlVXMxTDJ4RVZWQnFXbFZJYnpaQ1luVnlka1ZHTWtwcE1USjZZVVphVlhscWJEWmhPQzk1YzNaSVowSnpNREZYZGpsRFVHVlpMMU4yTVN0UVV6aHdkVVZZS3pjelpXbDNSblJEWWxacVJEUjVWRnBKU3pCWlkwcFpZekZMYzNGMVoyazNjV1pZUWpsdGJqbG9OR2REU25kdVZTOHZhbFEzWTJoMloyNVlPWGMzUkROb1FVMW5WRkpuTVU1TlRTOTFTMUVyTjBOVFpWWmpPVFoxV21ObGJ6Qkhka3MySzFCMFVsUmFUV05WUkhreWVEQkZjaXRoZVhCdVRtMDVjVXhhVkhWSmVXTlRObVU0ZFdKalJHRkxPR0o1V0hkYWExWnRkVUowU0dkSlVEaEVSbm8zYWxRelIzRTVRMnRUYzFwM2NscDBkME5pTkVnd1YyWkdSM0p6Y25kNE4yWmtURm8yZWxOT1ZEQkNUbkZxVjBvcmRXbEdObFp4V1cxSmFtOXdja1ZSWmpkM1puZzFVWE5aUlRjeE1YRkxOMmhRVG05dWJrWmpRVWw0TlhaNk0zQjVRblp4ZW1aMGFWRjBaRmxSZDBSSVFXVk9NV054ZURWV1FuRklRMjVOVDNSRVNVSTRVM295ZFVGU2NYbHhUVUpLVlZKSVRVbHNUbEpzU0VSQ1oxUk9URkJDTDIxek9Vc3dkamRyVldac1lXMUZVVVl2VUZBNE1tSTJSWEkzTTFkc0t6SlBVMnRYUzFOU2JVczRXV1F5Vmt0a2VUUndPVEp3UVVGM2JVVlJRVXhzY0hkdVRXczFRbFJoVjA1ck0yaFRTMGxLWWl0cE1pOTZiMWxUZG5BdlRrRnFORFkzVTJadGNtOWpSRVZwTmpsdVp6WnBhbmRKWjNCVldVOTNiVnBLU25GbWN6ZHlVSGhaVHpWV1lUa3JNRzA1TW5Sb1YwdG1helI2WlVsTVNtOWtRa1JtWjFWNWVteFJkRTVLU0Rkc1Z6RnJNR053ZDB0aVMyNTNXazU2VWtzemFYcElSMmhaZW05TVJYZG5PV3AzUlZBMlJrSXZaRlYzTlRKRWFWWjRPRXBFYzBKRWJIZFRlR1paTnpkU1ZuWmlaa1FyYUM5MlkwbHZSR3B4ZW05MlJGaFpSM1I1U2pGRVFVWlNSM1o1YzNaTGQxZEtXRVIzZFRVMmJWaFpkeTlLTm1OTFowRnBhVE0xV0N0cFEwZDJRemxpZVZSR1EzcHNTMWt3YlhsdVMzQkhTU3RZVVZaaVVHTjVTMXBPYzA1MFJ6RXpjVzV1UkhWNWFuVTRkWGRMV0ZCaksyMUtTR1ZvVDJsMVQwVlBaSGQ1YkZWTVZHUmxWMHBzUXpVeGJYZDVWbU40Ulhsck4yd3hhV05VU1dNMWVXWnFRWEJ0WmtsU04zazJZVGd3VVQwbVpuRmlLM1l4VmpJMmVGcHVha1l3V25GaFlUaDBlR2g0VFZsUlBRPT0KLnBpbnRlcmVzdC5jb20JVFJVRQkvCUZBTFNFCTE4MTA1MDI0NzUJX2IJIkFaT3ZWWTBXQlgxQ3JydVM2VkdQSnF0N2VxcHdnckdlOTJZNW5scEVQSlhKYXZMU2szaUFUTGVQTGc2ZGhHZlhqUkk9Igp3d3cucGludGVyZXN0LmNvbQlGQUxTRQkvCVRSVUUJMTc3NTk4OTUyMAlzZXNzaW9uRnVubmVsRXZlbnRMb2dnZWQJMQoucGludGVyZXN0LmNvbQlUUlVFCS8JVFJVRQkxNzc1OTQ3NzYwCV9waW50ZXJlc3RfcmVmZXJyZXIJaHR0cHM6Ly93d3cuYmluZy5jb20vCnd3dy5waW50ZXJlc3QuY29tCUZBTFNFCS8JRkFMU0UJMTc5MTQ5OTQ2MQlnX3N0YXRlCXsiaV9sIjowLCJpX2xsIjoxNzc1OTQ3NDYxOTAyLCJpX2UiOnsiZW5hYmxlX2l0cF9vcHRpbWl6YXRpb24iOjB9LCJpX2V0IjoxNzc1OTQ3NDYxOTAyLCJpX2IiOiJFT1h2YS9vZ3hWVlZxbGxJeDJLeG5KMEszRXhjQnhsQ2Fqd09yTlVIWGdFIn0K";
        fs.writeFileSync('./store/cookies.txt', Buffer.from(b64, 'base64').toString('utf8'));
    }
} catch(e) {}

// ─────────────────────────────────────────────
//  EMOJI BANKS  (name-change sets)
// ─────────────────────────────────────────────
const SETS = {
    faces:   ['🤡','🥸','😶‍🌫️','🫠','🥴','🤑','😈','👿','😵‍💫','🤧','🥲','😬','🫡','🧑‍💻','🧐'],
    hearts:  ['🎋','🎍','🪴','🎑','🌾','🍀','🌴','🪦','🌵','🎄','🍄','🍃','🌿','🍁','🌴'],
    hands:   ['🍕','🍔','🌮','🍜','🍣','🍩','🧁','🍰','🧋','🥞','🫔','🥙','🧆','🥗','🫕'],
    flowers: ['🏗️','🏚️','🏠','🏡','🏢','🏣','🏤','🏥','🏦','🏧','🏨','🏩','🏪','🏫','🏬'],
    sky:     ['⚽','🏀','🏈','⚾','🎾','🏐','🏉','🥏','🎱','🏑','🏒','🥍','🏸','🥊','🪃'],
    animals: ['🎸','🎹','🎺','🎻','🥁','🪕','🎷','🪗','🎙️','🎚️','🎛️','📻','🪘','🪈','🎼'],
    fruits:  ['🚂','🛳️','🏎️','🚁','🛻','🚡','🛶','🚤','🚠','🛺','🚜','🏍️','🛵','🚲','🛴'],
};

// ─────────────────────────────────────────────
//  TSPAM TEMPLATE  ({TARGET} and {EMOJI} replaced at runtime)
// ─────────────────────────────────────────────
const TSPAM_EMOJIS = ['🩷','❤️','🖤','💜'];
const TSPAM_BASE = `{TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🤣 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🩶 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🩷 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ❌ {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🦷 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ😂 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🎱 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ😘 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🚨 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🌹 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🤗 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🦵🏻 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🕧 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🕓 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🕔 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🕗 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🖤 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🤎 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ⌛ {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🙉 {TARGET}⇥ƬƲMƛƦƖ Mƛ ƘЄƳ ƤƛƝƬƳ ƇӇƲƦƛ ƘЄ MƲƬӇ MƛƦƲƓƛ🙄`;
const TSPAM_TEMPLATE = TSPAM_BASE;

const WORD_CYCLE = [
    '#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴⚛️','#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴👾','#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴🤖','#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴🖖','#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴🦠',
    '#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴⚡','#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴🩷','#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴💗','#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴🦁',
    '#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴🫪','#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴🤍','#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴👞','#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴🎩','#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴🔥','#𝗪ᴇᴀ𝗞 #𝗧ᴀᴛᴛ𝗢#𝗧ᴜᴍᴀʀ𝗜 #𝗠ᴀ चोदने हेतु निवेदन #𝗣ᴀᴛʀ𝗔︴💞︴🖤'
];

// ─────────────────────────────────────────────
//  FONT CONVERTER  (small caps)
// ─────────────────────────────────────────────
const GLYPH = {
    a:'ᴀ',b:'ʙ',c:'ᴄ',d:'ᴅ',e:'ᴇ',f:'ғ',g:'ɢ',h:'ʜ',i:'ɪ',j:'ᴊ',k:'ᴋ',l:'ʟ',
    m:'ᴍ',n:'ɴ',o:'ᴏ',p:'ᴘ',q:'ǫ',r:'ʀ',s:'ꜱ',t:'ᴛ',u:'ᴜ',v:'ᴠ',w:'ᴡ',x:'x',y:'ʏ',z:'ᴢ',
    A:'ᴀ',B:'ʙ',C:'ᴄ',D:'ᴅ',E:'ᴇ',F:'ғ',G:'ɢ',H:'ʜ',I:'ɪ',J:'ᴊ',K:'ᴋ',L:'ʟ',
    M:'ᴍ',N:'ɴ',O:'ᴏ',P:'ᴘ',Q:'ǫ',R:'ʀ',S:'ꜱ',T:'ᴛ',U:'ᴜ',V:'ᴠ',W:'ᴡ',X:'x',Y:'ʏ',Z:'ᴢ'
};
const g = str => str.split('').map(c => GLYPH[c] ?? c).join('');

const ITALIC_GLYPH = {
    a:'𝘢',b:'𝘣',c:'𝘤',d:'𝘥',e:'𝘦',f:'𝘧',g:'𝘨',h:'𝘩',i:'𝘪',j:'𝘫',k:'𝘬',l:'𝘭',m:'𝘮',n:'𝘯',o:'𝘰',p:'𝘱',q:'𝘲',r:'𝘳',s:'𝘴',t:'𝘵',u:'𝘶',v:'𝘷',w:'𝘸',x:'𝘹',y:'𝘺',z:'𝘻',
    A:'𝘈',B:'𝘉',C:'𝘊',D:'𝘋',E:'𝘌',F:'𝘍',G:'𝘎',H:'𝘏',I:'𝘐',J:'𝘑',K:'𝘒',L:'𝘓',M:'𝘔',N:'𝘕',O:'𝘖',P:'𝘗',Q:'𝘘',R:'𝘙',S:'𝘚',T:'𝘛',U:'𝘜',V:'𝘝',W:'𝘞',X:'𝘟',Y:'𝘠',Z:'𝘡'
};
const iFnt = str => str.split('').map(c => ITALIC_GLYPH[c] ?? c).join('');

// ─────────────────────────────────────────────
//  MENU  (matches your requested format exactly)
// ─────────────────────────────────────────────
const MENU_TEXT = () => `
  ┊ ⚡ *𝙑𝙀𝙀𝙍 𝗕𝗢𝗧 v8* ⚡
  ┊ 𝘱𝘳𝘦𝘧𝘪𝘹: ${PREFIX}  •  𝘥𝘦𝘷: 𝙑𝙀𝙀𝙍
  ╰───────────────────────
${fs.existsSync(PATH_BIO) ? `
  ✍️  *${g('BIO')}*
  ${g(fs.readFileSync(PATH_BIO,'utf8').trim())}
` : ''}
━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📂  *${g('MENUS')}*
━━━━━━━━━━━━━━━━━━━━━━━━━━━

> 🎯  ${PREFIX}targetmenu
       ↳ ${g('name change loops, spam, swipe,')}
         ${g('slide, 𝙑𝙀𝙀𝙍swipe, tspam — all')}
         ${g('attack commands with speed control')}

> 📥  ${PREFIX}dlmenu
       ↳ ${g('download instagram reels, youtube')}
         ${g('videos, songs from spotify,')}
         ${g('voice notes — media commands')}

> 👥  ${PREFIX}grpmenu
       ↳ ${g('group lock/unlock, mute users,')}
         ${g('promote/demote admin, add member,')}
         ${g('change pfp — group management')}

> 🎨  ${PREFIX}picmenu
       ↳ ${g('generate custom text images with')}
         ${g('20+ fonts, 15+ colors, emoji support')}

> 🎮  ${PREFIX}games
       ↳ ${g('coin flip, dice roll, rock paper')}
         ${g('scissors, magic 8ball — fun games')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━
> ⚙️  *${g('BOT SETTINGS')}*
━━━━━━━━━━━━━━━━━━━━━━━━━━━

  👑  ${PREFIX}admin         ${g('claim owner (dm)')}
  ❌  ${PREFIX}unadmin       ${g('remove ownership')}
  👥  ${PREFIX}sub           ${g('add sub-user (reply)')}
  🚫  ${PREFIX}unsub         ${g('remove sub-user')}
  🤖  ${PREFIX}addbot [num]  ${g('link new bot number')}
  🟢  ${PREFIX}on / ${PREFIX}off    ${g('toggle bot on/off')}
  🔄  ${PREFIX}restart       ${g('restart all bots')}
  🛑  ${PREFIX}killall       ${g('stop all running loops')}
  ⏱️  ${PREFIX}speed [cmd] [ms]  ${g('set loop speed')}
  🚫  ${PREFIX}block [num]   ${g('block a number')}
  ✅  ${PREFIX}unblock [num] ${g('unblock a number')}
  🖼️  ${PREFIX}banner        ${g('set menu banner (reply img/vid)')}
  🗑️  ${PREFIX}delbanner     ${g('remove menu banner')}
  ✍️  ${PREFIX}setbio [text] ${g('set bio in menu')}
  🗑️  ${PREFIX}delbio        ${g('remove bio')}
  🔤  ${PREFIX}setprefix [x] ${g('change command prefix')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━
> 📊  *${g('INFO')}*
━━━━━━━━━━━━━━━━━━━━━━━━━━━

  📡  ${PREFIX}alive    ${g('show online bots')}
  ⚡  ${PREFIX}ping     ${g('check bot speed')}
  📋  ${PREFIX}live     ${g('show active attacks')}
  📝  ${PREFIX}words    ${g('show word list')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━
> ⚛️ *𝙑𝙀𝙀𝙍 𝗕𝗢𝗧 v8* ⚛️
━━━━━━━━━━━━━━━━━━━━━━━━━━━`;

const TARGET_MENU = () => `
  ┊ 🎯 *𝗧𝗔𝗥𝗚𝗘𝗧 𝗠𝗘𝗡𝗨* 🎯
  ┊ 𝘱𝘳𝘦𝘧𝘪𝘹: ${PREFIX}  •  𝘥𝘦𝘷: 𝙑𝙀𝙀𝙍
  ╰───────────────────────

> ━━━ 🔥 *${g('name change')}* ━━━━━━━━━━━━━━

  ${PREFIX}anc1-7 [text]
    ↳ ${g('group name change loop with 7 emoji sets')}
    ↳ ${g('15 threads for maximum speed')}
    ↳ ${g('example')}: ${PREFIX}anc1 𝙑𝙀𝙀𝙍 BOT

  ${PREFIX}ancstop
    ↳ ${g('stop all name change loops')}

  ${PREFIX}quad1-4 [text]
    ↳ ${g('run 4 nc loops at once = ultra fast')}
    ↳ ${g('example')}: ${PREFIX}quad1 SPEED KING

  ${PREFIX}stopquad

  ${PREFIX}nc [text]
    ↳ ${g('word cycle — rotates abuse words')}
    ↳ ${g('15 threads, custom word list')}

  ${PREFIX}stopnc

  ${PREFIX}timenc [text] [ms]
    ↳ ${g('live clock ⏰ HH:MM:SS in group name')}

  ${PREFIX}stoptimenc

  ${PREFIX}desc [text]
    ↳ ${g('group description change loop')}

  ${PREFIX}stopdesc

> ━━━ 💣 *${g('spam / reply')}* ━━━━━━━━━━━━━

  ${PREFIX}txt [text] [ms]
    ↳ ${g('fast text spam with custom delay')}
    ↳ ${g('example')}: ${PREFIX}txt hello 50

  ${PREFIX}stoptxt

  ${PREFIX}swipe [text]
    ↳ ${g('auto reply to every message')}

  ${PREFIX}stopswipe

  ${PREFIX}areply [text]
    ↳ ${g('auto reply quoted to all messages')}

  ${PREFIX}stopreply

  ${PREFIX}slide [text] [ms]
    ↳ ${g('slide on target — reply first')}

  ${PREFIX}stopslide

  ${PREFIX}tspam [name] [ms]
    ↳ ${g('target name spam loop')}
    ↳ ${g('example')}: ${PREFIX}tspam 𝙑𝙀𝙀𝙍 15000

  ${PREFIX}stoptspam

> ━━━ ⚡ *${g('𝙑𝙀𝙀𝙍swipe')}* ━━━━━━━━━━━━━━━

  ${PREFIX}save [text]
    ↳ ${g('save text to your list')}

  ${PREFIX}saved
    ↳ ${g('view all saved texts')}

  ${PREFIX}delsaved
    ↳ ${g('delete all saved texts')}

  ${PREFIX}𝙑𝙀𝙀𝙍swipe @user
    ↳ ${g('swipe saved texts on target')}

  ${PREFIX}stop𝙑𝙀𝙀𝙍

> ━━━ 😎 *${g('react')}* ━━━━━━━━━━━━━━━━━━

  ${PREFIX}react [emoji]
    ↳ ${g('auto react on messages')}
    ↳ ${g('example')}: ${PREFIX}react ❤️

  ${PREFIX}stopreact

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ⏱️ ${PREFIX}speed [cmd] [ms]
    ↳ ${g('change speed for any loop')}
    ↳ ${g('example')}: ${PREFIX}speed anc1 50
━━━━━━━━━━━━━━━━━━━━━━━━━━━
> ⚛️ *𝙑𝙀𝙀𝙍 𝗕𝗢𝗧 v8* ⚛️
━━━━━━━━━━━━━━━━━━━━━━━━━━━`;

const DL_MENU = () => `
  ┊ 📥 *𝗗𝗢𝗪𝗡𝗟𝗢𝗔𝗗 𝗠𝗘𝗡𝗨* 📥
  ┊ 𝘱𝘳𝘦𝘧𝘪𝘹: ${PREFIX}  •  𝘥𝘦𝘷: 𝙑𝙀𝙀𝙍
  ╰───────────────────────

> ━━━ 📸 *${g('video download')}* ━━━━━━━━━━━

  ${PREFIX}insta [url]
    ↳ ${g('download instagram reel or post video')}
    ↳ ${g('paste the reel link after command')}
    ↳ ${g('example')}: ${PREFIX}insta https://instagram.com/reel/xyz

  ${PREFIX}dl [url]
    ↳ ${g('universal video downloader')}
    ↳ ${g('supports')}: YouTube, Twitter/X, TikTok,
      Instagram, Pinterest, Reddit, Facebook ${g('etc')}
    ↳ ${g('downloads in 720p mp4 (max 50mb)')}
    ↳ ${g('example')}: ${PREFIX}dl https://youtube.com/watch?v=abc

> ━━━ 🎵 *${g('music')}* ━━━━━━━━━━━━━━━━━━

  ${PREFIX}song [name]
    ↳ ${g('instant song download from spotify')}
    ↳ ${g('full song 320kbps + album art banner')}
    ↳ ${g('example')}: ${PREFIX}song Tum Hi Ho

  ${PREFIX}spotify [name]
    ↳ ${g('search top 5 songs — pick by number')}
    ↳ ${g('shows song name, artist, album, duration')}
    ↳ ${g('then reply')}: ${PREFIX}spotify 1
    ↳ ${g('example')}: ${PREFIX}spotify Kesariya

> ━━━ 🎤 *${g('voice')}* ━━━━━━━━━━━━━━━━━━

  ${PREFIX}voice [text]
    ↳ ${g('convert text to voice note')}
    ↳ ${g('auto detects hindi/english voice')}

  ${PREFIX}voiceatk [text] [ms]
    ↳ ${g('voice note spam loop')}
    ↳ ${g('minimum 1000ms delay')}

  ${PREFIX}stopvoice
    ↳ ${g('stop voice attack loop')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━> 
> ⚛️ *𝙑𝙀𝙀𝙍 𝗕𝗢𝗧 v8* ⚛️
━━━━━━━━━━━━━━━━━━━━━━━━━━━`;

const GRP_MENU = () => `
