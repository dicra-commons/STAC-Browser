<template>
  <section v-if="states.length > 0" class="states mb-4">
    <header>
      <h2 class="title me-2">{{ $t('states.title') }}</h2>
      <b-badge pill variant="secondary">{{ states.length }}</b-badge>
    </header>
    <p class="text-body-secondary">{{ $t('states.hint') }}</p>
    <div class="state-list">
      <b-button v-for="state in states" :key="state.id" :to="state.to" variant="outline-primary" size="sm">
        {{ state.name }}
      </b-button>
    </div>
  </section>
</template>

<script>
import { defineComponent } from 'vue';
import { mapGetters, mapState } from 'vuex';
import { fetchStates } from '../dicra-states';

export default defineComponent({
  name: "States",
  data() {
    return {
      states: []
    };
  },
  computed: {
    ...mapState(['data']),
    ...mapGetters(['toBrowserPath']),
    collectionId() {
      return this.data?.isCollection ? this.data.id : null;
    }
  },
  watch: {
    collectionId: {
      immediate: true,
      async handler(id) {
        this.states = [];
        if (!id) {
          return;
        }
        const collection = this.data;
        try {
          const states = await fetchStates(this.$store, collection);
          // The user may have moved on to another collection while this was loading
          if (this.collectionId === id) {
            const base = this.toBrowserPath(collection).replace(/\/$/, '');
            this.states = states.map(state => ({ ...state, to: `${base}/${state.id}` }));
          }
        } catch (error) {
          console.warn(`The states of '${id}' could not be loaded:`, error);
        }
      }
    }
  }
});
</script>

<style lang="scss" scoped>
.states {
  header {
    display: flex;
    align-items: center;
    margin-bottom: 0.5rem;
  }

  .state-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
}
</style>
