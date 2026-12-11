<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { api } from "../api";
import StatusBadge from "../components/StatusBadge.vue";

type Swap = {
  code: string;
  title: string;
  status: string;
  participantCount: number;
};

type MatchLink = {
  firstName: string;
  steamUsername: string;
  steamProfileUrl: string;
};

type JoinedSwap = Swap & { match: MatchLink | null };

const created = ref<Swap[]>([]);
const joined = ref<JoinedSwap[]>([]);
const loading = ref(true);
const error = ref("");
const showCancelled = ref(false);

const cancelledCount = computed(
  () =>
    joined.value.filter((s) => s.status === "cancelled").length +
    created.value.filter((s) => s.status === "cancelled").length,
);
const visibleJoined = computed(() =>
  showCancelled.value ? joined.value : joined.value.filter((s) => s.status !== "cancelled"),
);
const visibleCreated = computed(() =>
  showCancelled.value ? created.value : created.value.filter((s) => s.status !== "cancelled"),
);

onMounted(async () => {
  try {
    const res = await api.get<{ created: Swap[]; joined: JoinedSwap[] }>("/api/swaps/mine");
    created.value = res.created ?? [];
    joined.value = res.joined ?? [];
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Could not load your swaps";
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="space-y-8">
    <div class="flex justify-between items-center gap-4 flex-wrap">
      <h1 class="font-display text-3xl font-bold">Your swaps</h1>
      <div class="flex gap-2">
        <RouterLink
          to="/join"
          class="px-4 py-2 rounded-lg border border-white/10 text-sm hover:border-steam/50 transition"
        >
          Join
        </RouterLink>
        <RouterLink
          to="/create"
          class="px-4 py-2 rounded-lg bg-steam text-slate-950 font-semibold hover:brightness-110 transition"
        >
          New swap
        </RouterLink>
      </div>
    </div>

    <p v-if="loading" class="text-slate-500">Loading...</p>
    <p v-else-if="error" class="text-red-300">{{ error }}</p>
    <template v-else>
      <section class="space-y-3">
        <h2 class="font-display text-xl font-semibold">Swaps I'm in</h2>
        <p v-if="!joined.length" class="text-slate-500 text-sm">
          You haven't joined a swap yet.
          <RouterLink to="/join" class="text-steam hover:underline">Join one</RouterLink>
          to get your page back here if you lose the link.
        </p>
        <p v-else-if="!visibleJoined.length" class="text-slate-500 text-sm">
          Nothing active right now.
        </p>
        <ul v-else class="space-y-3">
          <li
            v-for="swap in visibleJoined"
            :key="swap.code"
            class="p-4 rounded-xl border border-white/10 bg-slate-900/50 flex justify-between items-center gap-3 flex-wrap"
          >
            <div>
              <h3 class="font-semibold">{{ swap.title }}</h3>
              <p class="text-slate-500 text-sm">
                Code: <span class="font-mono text-steam">{{ swap.code }}</span>
                · {{ swap.participantCount }} joined
                <template v-if="swap.match">
                  · gifting for {{ swap.match.firstName }}
                </template>
              </p>
            </div>
            <div class="flex items-center gap-3">
              <StatusBadge :status="swap.status" />
              <RouterLink
                :to="`/s/${swap.code}/me`"
                class="text-sm text-steam hover:underline"
              >
                My page
              </RouterLink>
              <a
                v-if="swap.match"
                :href="swap.match.steamProfileUrl"
                target="_blank"
                rel="noopener"
                class="text-sm text-steam hover:underline"
              >
                Open Steam profile
              </a>
            </div>
          </li>
        </ul>
      </section>

      <section class="space-y-3">
        <h2 class="font-display text-xl font-semibold">Swaps I made</h2>
        <p v-if="!created.length" class="text-slate-500 text-sm">
          You haven't created a swap yet.
          <RouterLink to="/create" class="text-steam hover:underline">Create one</RouterLink>.
        </p>
        <p v-else-if="!visibleCreated.length" class="text-slate-500 text-sm">
          Nothing active right now.
        </p>
        <ul v-else class="space-y-3">
          <li
            v-for="swap in visibleCreated"
            :key="swap.code"
            class="p-4 rounded-xl border border-white/10 bg-slate-900/50 flex justify-between items-center gap-3 flex-wrap"
          >
            <div>
              <h3 class="font-semibold">{{ swap.title }}</h3>
              <p class="text-slate-500 text-sm">
                Code: <span class="font-mono text-steam">{{ swap.code }}</span>
                · {{ swap.participantCount }} joined
              </p>
            </div>
            <div class="flex items-center gap-3">
              <StatusBadge :status="swap.status" />
              <RouterLink
                :to="`/swap/${swap.code}/manage`"
                class="text-sm text-steam hover:underline"
              >
                Manage
              </RouterLink>
            </div>
          </li>
        </ul>
      </section>

      <button
        v-if="cancelledCount"
        type="button"
        class="text-sm text-slate-500 hover:text-white transition"
        @click="showCancelled = !showCancelled"
      >
        {{ showCancelled ? "Hide" : "Show" }} {{ cancelledCount }} cancelled
        {{ cancelledCount === 1 ? "swap" : "swaps" }}
      </button>
    </template>
  </div>
</template>
