<template>
  <div class="state-items">
    <header class="mb-3">
      <h2 class="title me-2">{{ stateName }}</h2>
      <b-badge v-if="!loading && !failed" pill variant="secondary">{{ total }}</b-badge>
    </header>
    <p>
      <router-link :to="collectionRoute">{{ $t('states.back', { title: collectionTitle }) }}</router-link>
    </p>
    <Loading v-if="loading" />
    <b-alert v-else-if="failed" variant="danger" show>{{ $t('states.failed') }}</b-alert>
    <b-alert v-else-if="years.length === 0" variant="info" show>{{ $t('states.none') }}</b-alert>
    <template v-else>
      <b-alert v-if="shown < total" variant="warning" show>{{ $t('states.truncated', { shown, total }) }}</b-alert>
      <section v-for="group in years" :key="group.year" class="year mb-4">
        <h3>
          {{ group.year }}
          <b-badge pill variant="secondary">{{ group.items.length }}</b-badge>
        </h3>
        <b-list-group>
          <b-list-group-item v-for="item in group.items" :key="item.id" :to="item.to" class="d-flex justify-content-between">
            <span>{{ item.date }}</span>
            <small class="text-body-secondary">{{ item.id }}</small>
          </b-list-group-item>
        </b-list-group>
      </section>
    </template>
  </div>
</template>

<script>
import { defineComponent } from 'vue';
import { mapState } from 'vuex';
import Loading from '../components/Loading.vue';
import { fetchStateItems, titleCase } from '../dicra-states';

export default defineComponent({
  name: "StateItems",
  components: {
    Loading
  },
  props: {
    collectionPath: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      loading: true,
      failed: false,
      features: [],
      total: 0
    };
  },
  computed: {
    ...mapState(['data']),
    collection() {
      return this.data?.isCollection ? this.data : null;
    },
    collectionRoute() {
      return `/${this.collectionPath}`;
    },
    collectionTitle() {
      return this.collection?.title || this.collection?.id || '';
    },
    stateName() {
      return titleCase(this.features[0]?.properties?.['dicra:state_name'] || this.state);
    },
    shown() {
      return this.features.length;
    },
    years() {
      const groups = new Map();
      for (const feature of this.features) {
        const datetime = feature.properties?.datetime || '';
        const year = datetime.slice(0, 4) || '?';
        if (!groups.has(year)) {
          groups.set(year, []);
        }
        groups.get(year).push({
          id: feature.id,
          date: datetime.slice(0, 10),
          to: `${this.collectionRoute}/items/${feature.id}`
        });
      }
      return [...groups].map(([year, items]) => ({ year, items }));
    },
    request() {
      return this.collection ? `${this.collection.id}/${this.state}` : null;
    }
  },
  watch: {
    request: {
      immediate: true,
      async handler(request) {
        this.features = [];
        this.total = 0;
        this.failed = false;
        if (!request) {
          return;
        }
        this.loading = true;
        try {
          const result = await fetchStateItems(this.$store, this.collection, this.state);
          if (this.request === request) {
            this.features = result.features;
            this.total = result.total;
          }
        } catch (error) {
          console.error(error);
          this.failed = true;
        } finally {
          if (this.request === request) {
            this.loading = false;
          }
        }
      }
    }
  }
});
</script>

<style lang="scss" scoped>
.state-items {
  header {
    display: flex;
    align-items: center;
  }
}
</style>
