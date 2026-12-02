<template>
  <div class="mx-auto max-w-6xl space-y-6 py-6">
    <section class="rounded-lg bg-primary p-6 text-inverted">
      <h1 class="mb-3 text-2xl font-bold">Getting Started with Spring Boot Startup Analysis</h1>
      <p class="leading-relaxed">
        This tool analyzes startup performance using Spring Boot Actuator's
        <code class="rounded bg-black/20 px-2 py-1 font-mono text-sm">/actuator/startup</code>
        endpoint, available since
        <ULink
          to="https://spring.io/blog/2020/11/12/spring-boot-2-4-0-available-now"
          target="_blank"
          class="text-inherit underline hover:opacity-80"
          >Spring Boot 2.4.0</ULink
        >. View
        <ULink
          to="https://docs.spring.io/spring-boot/reference/features/spring-application.html#features.spring-application.startup-tracking"
          target="_blank"
          class="text-inherit underline hover:opacity-80"
          >Application Startup tracking docs</ULink
        >
        and
        <ULink
          to="https://docs.spring.io/spring-boot/docs/current/actuator-api/htmlsingle/#startup"
          target="_blank"
          class="text-inherit underline hover:opacity-80"
          >Actuator startup docs</ULink
        >.
      </p>
    </section>

    <UCard>
      <template #header>
        <StepHeading
          step="1"
          title="Enable Startup Event Collection"
        />
      </template>
      <p class="mb-4 text-muted">
        Add <code class="inline-code">BufferingApplicationStartup</code> to your Spring Boot
        application's main class to enable startup event collection. The buffer size (1000)
        determines how many events are tracked:
      </p>
      <CodeBlock
        :code="codeJavaApp"
        language="java"
        filename="App.java"
      />
    </UCard>

    <UCard :ui="{ body: 'space-y-6' }">
      <template #header>
        <StepHeading
          step="2"
          title="Configure for Remote URL Analysis (Optional)"
        />
      </template>
      <div>
        <h3 class="mb-2 flex items-center gap-2 text-lg font-medium text-highlighted">
          <UIcon
            name="i-lucide-shield"
            class="text-primary"
          />
          Enable CORS
        </h3>
        <p class="mb-3 text-muted">
          To analyze your application directly via URL, configure Cross-Origin Resource Sharing
          (CORS) to allow requests from this web application. Add the following to your
          <code class="inline-code">application.properties</code>:
        </p>
        <CodeBlock
          :code="codeProperties"
          language="properties"
          filename="application.properties"
        />
      </div>

      <div>
        <h3 class="mb-2 flex items-center gap-2 text-lg font-medium text-highlighted">
          <UIcon
            name="i-lucide-lock-open"
            class="text-primary"
          />
          Configure Actuator Security (if applicable)
        </h3>
        <p class="mb-3 text-muted">
          If your application uses Spring Security, you'll need to permit access to actuator
          endpoints. See the
          <ULink
            to="https://docs.spring.io/spring-boot/docs/current/reference/html/actuator.html#actuator.endpoints.security"
            target="_blank"
            class="font-medium text-primary hover:underline"
            >official documentation</ULink
          >
          for detailed security configuration options. Example configuration:
        </p>
        <CodeBlock
          :code="codeJavaSecurity"
          language="java"
          filename="ActuatorSecurityConfiguration.java"
        />
      </div>
    </UCard>

    <div class="grid gap-4 md:grid-cols-2">
      <UPageCard
        icon="i-lucide-file-json"
        title="Analyze from File"
        :as="{ title: 'h3' }"
        variant="outline"
      >
        <template #description>
          Download the JSON response from your application's
          <code class="inline-code whitespace-nowrap">/actuator/startup</code>
          endpoint, save it as a <code class="inline-code">.json</code> file, and upload it using
          the file input on the home page.
        </template>
      </UPageCard>

      <UPageCard
        icon="i-lucide-code"
        title="Analyze from Text"
        :as="{ title: 'h3' }"
        variant="outline"
      >
        <template #description>
          Copy the raw JSON response from your application's
          <code class="inline-code whitespace-nowrap">/actuator/startup</code>
          endpoint and paste it directly into the text area on the home page for immediate analysis.
        </template>
      </UPageCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeBlock from '@/components/CodeBlock.vue'
import StepHeading from '@/components/StepHeading.vue'

const codeJavaApp = `@SpringBootApplication
public class App {
  public static void main(String[] args) {
    SpringApplication application = new SpringApplication(App.class);
    application.setApplicationStartup(new BufferingApplicationStartup(1000));
    application.run(args);
  }
}`

const codeJavaSecurity = `@Configuration(proxyBeanMethods = false)
public class ActuatorSecurityConfiguration {
  @Bean
  public SecurityFilterChain actuatorSecurityFilterChain(HttpSecurity http) throws Exception {
    http.securityMatcher(EndpointRequest.toAnyEndpoint())
      .authorizeHttpRequests((requests) -> requests.anyRequest().permitAll());
    return http.build();
  }
}`

const codeProperties = `management.endpoints.web.exposure.include=startup
management.endpoints.web.cors.allowed-origins=https://alexey-lapin.github.io
management.endpoints.web.cors.allowed-methods=GET,POST`
</script>

<style scoped>
@reference '../assets/main.css';

.inline-code {
  @apply rounded bg-elevated px-1.5 py-0.5 font-mono text-sm text-default;
}
</style>
